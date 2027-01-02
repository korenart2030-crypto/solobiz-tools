import {PDFDocument,rgb,degrees} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

const valid = s => typeof s==='string' && /^[a-z0-9][a-z0-9-]{0,99}$/.test(s);
const fail = (code,status=403) => Response.json({code,...(code==='VIP_PDF_LIMIT'?{remaining:0}:{})},
  {status,headers:{'Cache-Control':'private, no-store'}});

const MAX_PDF_BYTES=15_000_000;
function tooLarge(object) {
  if (!object || !Number.isSafeInteger(object.size) || object.size<=0) throw Error('Missing private object');
  return object.size>MAX_PDF_BYTES;
}

async function copyWithFooter(env,source,email) {
  const fontFile=await env.VIP_FONTS.get('vip-ko.ttf');
  if (!fontFile) throw Error('Missing private object');
  const pdf=await PDFDocument.load(await source.arrayBuffer(),{updateMetadata:false});
  pdf.registerFontkit(fontkit);
  const font=await pdf.embedFont(await fontFile.arrayBuffer(),{subset:true});
  const text='이 파일은 '+email+' 님 전용 소장본입니다';
  const supported=new Set(font.getCharacterSet());
  if (!pdf.getPageCount() || Array.from(text).some(c=>!supported.has(c.codePointAt(0)))) throw Error('Missing glyph');
  for (const page of pdf.getPages()) {
    const {x,y,width:w,height:h}=page.getCropBox();
    const angle=(page.getRotation().angle%360+360)%360;
    const width=angle%180?h:w;
    const size=Math.min(10,(width-16)/font.widthOfTextAtSize(text,1));
    if (size<=0) throw Error('Invalid page');
    const offset=(width-font.widthOfTextAtSize(text,size))/2;
    const [left,bottom]=({0:[offset,6],90:[w-6,offset],180:[w-offset,h-6],270:[6,h-offset]})[angle];
    page.drawText(text,{x:x+left,y:y+bottom,size,font,rotate:degrees(angle),color:rgb(.28,.28,.28)});
  }
  pdf.setSubject(text);
  pdf.setKeywords([email]);
  return pdf.save();
}

export async function download(env,sql,session,now,month,id,clock) {

  const user=await sql('SELECT email FROM active_mang_sessions WHERE session=? AND valid_until>?',session,now).first();
  if (!user) return fail('VIP_REQUIRED');
  const email=user.email;
  const allowed=await sql(`INSERT INTO vip_pdf_requests(account,at)
    SELECT ?,? WHERE (SELECT count(*) FROM vip_pdf_requests WHERE account=? AND at>?)<5
    AND (SELECT count(*) FROM vip_pdf_requests WHERE account=? AND at>=?)<20 RETURNING at`,
    email,now,email,now-60,email,now-(now+32400)%86400).first();
  if (!allowed) return fail('VIP_PDF_RATE',429);
  if (!valid(id)) return fail('VIP_BOOK_INVALID');
  const book=await sql('SELECT object_key FROM vip_pdf_catalog WHERE on_sale=1 AND book_id=?',id).first();
  if (!book || !book.object_key.endsWith('.pdf')) return fail('VIP_BOOK_INVALID');
  const other=await sql('SELECT count(*) n FROM vip_pdf_downloads WHERE user_email_normalized=? AND yyyymm=? AND book_id<>?',email,month,id).first();
  if (other.n>=2) return fail('VIP_PDF_LIMIT');
  // Never return the unmarked source, even when a font, PDF or R2 operation fails.
  const metadata=await env.VIP_BOOKS.head(book.object_key);
  if (tooLarge(metadata)) return fail('VIP_PDF_TOO_LARGE',413);
  const source=await env.VIP_BOOKS.get(book.object_key);
  // An object can be replaced between HEAD and GET. Check again before buffering.
  if (tooLarge(source)) {
    await source.body?.cancel();
    return fail('VIP_PDF_TOO_LARGE',413);
  }
  const bytes=await copyWithFooter(env,source,email);
  const finalTime=clock();
  if (Math.floor((now+32400)/86400)!==Math.floor((finalTime+32400)/86400)) return fail('VIP_DAY_CHANGED',409);
  try {
    // Single write serializes concurrent claims. The trigger ignores repeats.
    await sql(`INSERT OR IGNORE INTO vip_pdf_downloads(user_email_normalized,yyyymm,book_id,downloaded_at)
      SELECT email,?,?,? FROM active_mang_sessions WHERE session=? AND email=? AND valid_until>?
      AND EXISTS(SELECT 1 FROM vip_pdf_catalog WHERE book_id=? AND object_key=? AND on_sale=1)`,
      month,id,finalTime,session,email,finalTime,id,book.object_key).run();
  } catch (e) {
    if (String(e.message).includes('VIP_PDF_LIMIT')) return fail('VIP_PDF_LIMIT');
    throw e;
  }
  if (!await sql(`SELECT 1 FROM active_mang_sessions s JOIN vip_pdf_downloads d ON d.user_email_normalized=s.email
     JOIN vip_pdf_catalog b ON d.book_id=b.book_id WHERE s.session=? AND s.valid_until>? AND d.yyyymm=?
     AND d.book_id=? AND b.on_sale=1 AND b.object_key=?`,session,finalTime,month,id,book.object_key).first()) return fail('VIP_REQUIRED');
  let offset=0;
  return new Response(new ReadableStream({pull(controller){
    if (offset>=bytes.length) return controller.close();
    controller.enqueue(bytes.slice(offset,offset+65536));
    offset+=65536;
  }}),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+id+'.pdf"',
    'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
