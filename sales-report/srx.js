/* Sales Report — pembuat file Excel (xlsx) di browser + pratinjau. Tanpa library luar, tanpa server. */
(function(){
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  var CRC=null;
  function crc32(b){
    if(!CRC){CRC=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);CRC[n]=c>>>0;}}
    var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CRC[(c^b[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;
  }
  function zip(files){
    var parts=[],central=[],off=0,enc=new TextEncoder();
    files.forEach(function(f){
      var nm=enc.encode(f.name),d=enc.encode(f.data),crc=crc32(d);
      var lh=new DataView(new ArrayBuffer(30));
      lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);
      lh.setUint16(10,0,true);lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,d.length,true);
      lh.setUint32(22,d.length,true);lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
      parts.push(new Uint8Array(lh.buffer),nm,d);
      var ch=new DataView(new ArrayBuffer(46));
      ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);
      ch.setUint16(10,0,true);ch.setUint16(12,0,true);ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);
      ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nm.length,true);
      ch.setUint16(30,0,true);ch.setUint16(32,0,true);ch.setUint16(34,0,true);ch.setUint16(36,0,true);
      ch.setUint32(38,0,true);ch.setUint32(42,off,true);
      central.push(new Uint8Array(ch.buffer),nm);
      off+=30+nm.length+d.length;
    });
    var cs=central.reduce(function(s,a){return s+a.length},0);
    var en=new DataView(new ArrayBuffer(22));
    en.setUint32(0,0x06054b50,true);en.setUint16(8,files.length,true);en.setUint16(10,files.length,true);
    en.setUint32(12,cs,true);en.setUint32(16,off,true);
    return new Blob(parts.concat(central,[new Uint8Array(en.buffer)]),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  var NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  var RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var HDR='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  /* rows: [{k:'NAMA', val:123}] sudah diurutkan; monthLabel: "OMSET DESEMBER '26" */
  function xlsxDept(rows,monthLabel){
    var n=rows.length,last=n+1,tot=n+2;
    var total=rows.reduce(function(s,r){return s+r.val},0);
    function sS(r,s){return '<c r="'+r+'" t="inlineStr"><is><t>'+esc(s)+'</t></is></c>'}
    function sN(r,v,st){return '<c r="'+r+'" s="'+st+'"><v>'+v+'</v></c>'}
    function sF(r,f,v,st){return '<c r="'+r+'" s="'+st+'"><f>'+esc(f)+'</f><v>'+v+'</v></c>'}
    var sd='<row r="1">'+sS('A1','DEPARTMENT')+sS('B1','CONTRIBUTION (INCLUDE TAX)')+sS('C1','%')+'</row>';
    rows.forEach(function(r,i){var R=i+2;
      sd+='<row r="'+R+'">'+sS('A'+R,r.k)+sN('B'+R,Math.round(r.val),1)+sF('C'+R,'B'+R+'/$B$'+tot,total?(r.val/total).toFixed(6):0,2)+'</row>';});
    sd+='<row r="'+tot+'">'+sS('A'+tot,monthLabel)+sF('B'+tot,'SUM(B2:B'+last+')',Math.round(total),1)+sF('C'+tot,'SUM(C2:C'+last+')',1,2)+'</row>';
    var sheet=HDR+'<worksheet xmlns="'+NS+'" xmlns:r="'+RNS+'"><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="2" width="28" customWidth="1"/><col min="3" max="3" width="10" customWidth="1"/></cols><sheetData>'+sd+'</sheetData><drawing r:id="rId1"/></worksheet>';
    var styles=HDR+'<styleSheet xmlns="'+NS+'"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>';
    var wb=HDR+'<workbook xmlns="'+NS+'" xmlns:r="'+RNS+'"><sheets><sheet name="Department" sheetId="1" r:id="rId1"/></sheets></workbook>';
    var wbRels=HDR+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    var rels=HDR+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
    var sRels=HDR+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>';
    var dRels=HDR+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/></Relationships>';
    var drawing=HDR+'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor><xdr:from><xdr:col>4</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>12</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>24</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Chart 1"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="'+RNS+'" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>';
    var nz=rows.filter(function(r){return r.val>0}).length, cLast=nz+1;
    var PAL=['4F81BD','C0504D','8064A2','9BBB59','4BACC6','F79646','84A5D2','D08482','B1A0C7','FABF8F','B9CDE5','C5E0B4'];
    function PIE_COLORS(n){var s='';for(var i=0;i<n;i++){s+='<c:dPt><c:idx val="'+i+'"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="'+PAL[i%PAL.length]+'"/></a:solidFill></c:spPr></c:dPt>';}return s;}
    var chart=HDR+'<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+RNS+'"><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>Contribution by Department</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:pieChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:strRef><c:f>Department!$B$1</c:f></c:strRef></c:tx>'+PIE_COLORS(nz)+'<c:dLbls><c:numFmt formatCode="0%" sourceLinked="0"/><c:dLblPos val="bestFit"/><c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/><c:showLeaderLines val="1"/></c:dLbls><c:cat><c:strRef><c:f>Department!$A$2:$A$'+cLast+'</c:f><c:strCache><c:ptCount val="'+nz+'"/>'+rows.filter(function(r){return r.val>0}).map(function(r,i){return '<c:pt idx="'+i+'"><c:v>'+esc(r.k)+'</c:v></c:pt>'}).join('')+'</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>Department!$B$2:$B$'+cLast+'</c:f><c:numCache><c:formatCode>#,##0</c:formatCode><c:ptCount val="'+nz+'"/>'+rows.filter(function(r){return r.val>0}).map(function(r,i){return '<c:pt idx="'+i+'"><c:v>'+Math.round(r.val)+'</c:v></c:pt>'}).join('')+'</c:numCache></c:numRef></c:val></c:ser><c:firstSliceAng val="0"/></c:pieChart></c:plotArea><c:legend><c:legendPos val="r"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/></c:chart></c:chartSpace>';
    var ct=HDR+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/><Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/></Types>';
    return zip([
      {name:'[Content_Types].xml',data:ct},{name:'_rels/.rels',data:rels},
      {name:'xl/workbook.xml',data:wb},{name:'xl/_rels/workbook.xml.rels',data:wbRels},
      {name:'xl/worksheets/sheet1.xml',data:sheet},{name:'xl/worksheets/_rels/sheet1.xml.rels',data:sRels},
      {name:'xl/styles.xml',data:styles},
      {name:'xl/drawings/drawing1.xml',data:drawing},{name:'xl/drawings/_rels/drawing1.xml.rels',data:dRels},
      {name:'xl/charts/chart1.xml',data:chart}
    ]);
  }
  function download(blob,name){
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
    document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);
  }
  /* Pratinjau HTML: tabel + pie chart (SVG) */
  function previewHtml(rows,monthLabel){
    var total=rows.reduce(function(s,r){return s+r.val},0);
    var n=function(v){return Math.round(v).toLocaleString('id-ID')};
    var pc=function(v){return total?Math.round(v/total*100)+'%':'0%'};
    var tb='<table class="pv"><thead><tr><th>DEPARTMENT</th><th>CONTRIBUTION (INCLUDE TAX)</th><th>%</th></tr></thead><tbody>'+
      rows.map(function(r){return '<tr><td>'+esc(r.k)+'</td><td>'+n(r.val)+'</td><td>'+pc(r.val)+'</td></tr>'}).join('')+
      '<tr class="tot"><td>'+esc(monthLabel)+'</td><td colspan="2">'+n(total)+'</td></tr></tbody></table>';
    var cols=['#4F81BD','#C0504D','#8064A2','#9BBB59','#4BACC6','#F79646','#84A5D2','#D08482','#B1A0C7','#FABF8F','#B9CDE5','#C5E0B4'];
    var cx=110,cy=110,r=100,ang=-Math.PI/2,sl='',lg='',k=0;
    rows.filter(function(x){return x.val>0}).forEach(function(x){
      var frac=x.val/total,a2=ang+frac*2*Math.PI,large=frac>0.5?1:0;
      var x1=cx+r*Math.cos(ang),y1=cy+r*Math.sin(ang),x2=cx+r*Math.cos(a2),y2=cy+r*Math.sin(a2);
      var c=cols[k%cols.length];
      sl+='<path d="M'+cx+','+cy+' L'+x1.toFixed(2)+','+y1.toFixed(2)+' A'+r+','+r+' 0 '+large+' 1 '+x2.toFixed(2)+','+y2.toFixed(2)+' Z" fill="'+c+'"><title>'+esc(x.k)+': '+pc(x.val)+'</title></path>';
      lg+='<div class="lgi"><span class="sw" style="background:'+c+'"></span><span class="ln">'+esc(x.k)+'</span><span class="lp">'+pc(x.val)+'</span></div>';
      ang=a2;k++;
    });
    return '<div class="tw">'+tb+'</div><div class="pie"><svg viewBox="0 0 220 220" width="220" height="220">'+sl+'</svg><div class="lg">'+lg+'</div></div>';
  }
  window.SRX={xlsxDept:xlsxDept,download:download,previewHtml:previewHtml};
})();
