// Small offline Office Open XML writer for the four-column annual statement.
// ZIP store mode; text is always inline, never a formula.
(function(root){
'use strict';
function archive(files){
 const bytes=[],central=[],utf8=s=>Array.from(new TextEncoder().encode(s));
 const u16=n=>[n&255,(n>>>8)&255],u32=n=>u16(n).concat(u16(n>>>16));
 for(const [name,xml] of Object.entries(files)){
  const path=utf8(name),data=utf8(xml),offset=bytes.length;
  let crc=-1;
  for(const byte of data){
   crc^=byte;
   for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  const h=[...u16(20),0,0,0,0,0,0,33,0,...u32(~crc),...u32(data.length),...u32(data.length),...u16(path.length),0,0];
  bytes.push(80,75,3,4,...h,...path,...data);
  central.push(80,75,1,2,20,0,...h,...Array(10).fill(0),...u32(offset),...path);
 }
 const count=u16(Object.keys(files).length),start=bytes.length;
 bytes.push(...central,80,75,5,6,0,0,0,0,...count,...count,...u32(central.length),...u32(start),0,0);
 return Uint8Array.from(bytes);
}
function workbook(rows){
 const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const type='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const links=pairs=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+pairs.map(([kind,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+kind+'" Target="'+target+'"/>').join('')+'</Relationships>';
 const data=rows.map((row,i)=>'<row r="'+(i+1)+'" ht="23" customHeight="1">'+row.map((v,j)=>{
  const num=i>0&&j>0&&Number.isFinite(Number(v)),style=!i||i===rows.length-1?1:num?2:0;
  const safe=String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return '<c r="'+('ABCD'[j])+(i+1)+'" s="'+style+'" '+(num?'t="n"><v>'+v+'</v>':'t="inlineStr"><is><t>'+safe+'</t></is>')+'</c>';
 }).join('')+'</row>').join('');
 return archive({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+type+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+type+'worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="'+type+'styles+xml"/></Types>',
 '_rels/.rels':links([['officeDocument','xl/workbook.xml']]),
 'xl/workbook.xml':'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="WorkLedger" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':links([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]),
 'xl/styles.xml':'<styleSheet xmlns="'+main+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF146554"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFill="1" applyFont="1"/><xf xfId="0" numFmtId="4" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="4" width="20" customWidth="1"/></cols><sheetData>'+data+'</sheetData></worksheet>'
 });
}
root.workbook=workbook;
})(typeof window==='undefined'?module.exports:window);
