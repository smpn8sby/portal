// ======================================================================
// staf.js : kode khusus GURU dan ADMIN (dipisah dari index.html).
// Diunduh otomatis oleh index.html hanya setelah guru/admin berhasil login.
// Setiap kali berkas ini diubah, naikkan STAF_VERSI di index.html.
// ======================================================================
var listPesertaAdmin = [];
var chartMapelInstance = null;
var chartTop10Instance = null;
var chartBottom10Instance = null;
var globalBelumData = {};

// ==== FITUR DELAY PENCARIAN (DEBOUNCE ANTI-LAG) ====
var timerPeserta;
function delayFilterPeserta() {
clearTimeout(timerPeserta);
timerPeserta = setTimeout(function(){ filterTablePeserta(); }, 400);
}

var timerHasil;
function delayFilterHasil() {
clearTimeout(timerHasil);
timerHasil = setTimeout(function(){ filterTableCustom(); }, 400);
}

function filterTablePeserta() {
var input = document.getElementById('searchPesertaAdmin');
var filter = input.value.toLowerCase();
var tbody = document.getElementById('pesertaTableBody');
var trs = tbody.getElementsByTagName('tr');
for (var i = 0; i < trs.length; i++) {
var match = false;
var tds = trs[i].getElementsByTagName('td');
for (var j = 0; j < tds.length; j++) {
if (!tds[j]) continue;
var text = tds[j].innerText.toLowerCase();
var inputElem = tds[j].querySelector('input');
if (inputElem) text = inputElem.value.toLowerCase();
if (text.indexOf(filter) !== -1) { match = true; break; }
}
trs[i].style.display = match ? '' : 'none';
}
}

function filterTable(inputId, tbodyId) {
var input = document.getElementById(inputId);
var filter = input.value.toLowerCase();
var tbody = document.getElementById(tbodyId);
var trs = tbody.getElementsByTagName('tr');
for (var i = 0; i < trs.length; i++) {
var match = false;
var tds = trs[i].getElementsByTagName('td');
for (var j = 0; j < tds.length; j++) {
if (tds[j] && tds[j].innerText.toLowerCase().indexOf(filter) !== -1) { match = true; break; }
}
trs[i].style.display = match ? '' : 'none';
}
}

function filterTableCustom() {
var input = document.getElementById('searchHasilAdmin');
var filterText = input.value.toLowerCase();
var filterAsesmen = document.getElementById('filterAsesmenHasil').value;
var tbody = document.getElementById('hasilTableBody');
var trs = tbody.getElementsByTagName('tr');

var thead = document.getElementById('hasilTableHeader');
var kelasIdx = -1;
if (thead && thead.rows.length > 0) {
var ths = thead.rows[0].getElementsByTagName('th');
for(var i=0; i<ths.length; i++) {
if(ths[i].innerText.toLowerCase().indexOf('kelas') !== -1) kelasIdx = i;
}
}

for (var i = 0; i < trs.length; i++) {
var tds = trs[i].getElementsByTagName('td');
var matchText = false;
for (var j = 0; j < tds.length; j++) {
if (tds[j] && tds[j].innerText.toLowerCase().indexOf(filterText) !== -1) { matchText = true; break; }
}

var matchAsesmen = true;
if (kelasIdx > -1 && tds[kelasIdx] && filterAsesmen !== "Semua") {
var kelasVal = tds[kelasIdx].innerText.toUpperCase();
if (filterAsesmen === "SAS KELAS 7" && kelasVal.indexOf("7") === -1) matchAsesmen = false;
else if (filterAsesmen === "SAS KELAS 8" && kelasVal.indexOf("8") === -1) matchAsesmen = false;
else if ((filterAsesmen === "USP" || filterAsesmen === "SAS KELAS 9") && kelasVal.indexOf("9") === -1) matchAsesmen = false;
}

trs[i].style.display = (matchText && matchAsesmen) ? '' : 'none';
}
}

function salinBelumSiswa(kelasId) {
var div = document.getElementById('siswa_list_' + kelasId);
if(!div) return;
var items = div.getElementsByTagName('li');
var names = [];
for(var i=0; i<items.length; i++) { names.push(items[i].innerText.trim()); }
var textToCopy = names.join("\n");

var tempInput = document.createElement("textarea");
tempInput.value = textToCopy;
document.body.appendChild(tempInput);
tempInput.select();
document.execCommand("copy");
document.body.removeChild(tempInput);
showToast("Daftar siswa berhasil disalin!", "success");
}

var MON_BAGIAN = ['guru', 'peserta', 'mapel', 'ba', 'dh'];

function monMuat() {
if (typeof google === 'undefined' || !google.script || !currentUser) return;
var id = ++monSeri; monData = {}; monGagal = {}; monWaktu = '';
function selesai() {
var d = new Date(); monWaktu = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
if (currentTab === 'admin-monitor') monRender();
}
google.script.run.withSuccessHandler(function(d) {
if (id !== monSeri) return;
for (var i = 0; i < MON_BAGIAN.length; i++) {
var k = MON_BAGIAN[i];
if (!d || !d[k] || d[k].gagal) monGagal[k] = true; else monData[k] = d[k];
}
selesai();
}).withFailureHandler(function() {
if (id !== monSeri) return;
for (var i = 0; i < MON_BAGIAN.length; i++) monGagal[MON_BAGIAN[i]] = true;
selesai();
}).getRingkasanMonitoring();
monRender();
}

function monAda(v) { return String(v === null || v === undefined ? '' : v).trim() !== ''; }
function monAngka(n, label, buruk) { return '<div class="mon-angka' + (buruk ? ' buruk' : '') + '"><b>' + n + '</b><small>' + label + '</small></div>'; }
function monChip(label, n, buruk) { return '<span class="mon-chip' + (buruk ? ' buruk' : '') + '">' + esc(label) + ' <b>' + n + '</b></span>'; }
function monGagalHasil() { return { ok: false, isi: '', cat: ['Gagal memuat dari server.'] }; }
function monSebut(arr) { return arr.slice(0, 3).join(', ') + (arr.length > 3 ? ' dan ' + (arr.length - 3) + ' lainnya' : ''); }

function monBangunGuru() {
if (monGagal.guru) return monGagalHasil();
var d = monData.guru; if (d === undefined) return null;
var n = d.n, t = d.t, cat = [];
if (!n) cat.push('Belum ada data guru.'); else if (t < n) cat.push((n - t) + ' guru belum punya tanda tangan.');
return { ok: !cat.length, isi: '<div class="mon-angka-grid">' + monAngka(n, 'Data Guru', !n) + monAngka(t, 'Tanda Tangan', n > 0 && t < n) + '</div>', cat: cat };
}

function monBangunPeserta(ps) {
if (ps === 'gagal') return monGagalHasil();
if (!ps) return null;
var s = ps.s, p = ps.p, k = ps.k, t = ps.t, dk = ps.dk, dp = ps.dp, cat = [];
if (!s) cat.push('Belum ada data peserta.');
else {
if (p < s) cat.push((s - p) + ' siswa belum punya password.');
if (k < s) cat.push((s - k) + ' siswa belum punya kode peserta.');
if (t < s) cat.push((s - t) + ' siswa belum punya tanda tangan.');
if (dk) cat.push(dk + ' kode peserta kembar.');
if (dp) cat.push(dp + ' password kembar.');
}
return { ok: !cat.length, isi: '<div class="mon-angka-grid">' + monAngka(s, 'Siswa', !s) + monAngka(p, 'Password', s > 0 && p < s || dp > 0) + monAngka(k, 'Kode Peserta', s > 0 && k < s || dk > 0) + monAngka(t, 'Tanda Tangan', s > 0 && t < s) + '</div>', cat: cat };
}

function monBangunKelas(ps) {
if (ps === 'gagal') return monGagalHasil();
if (!ps) return null;
var peta = ps.kelas || {}, tanpa = ps.kelasTanpa, cat = [], kunci = [];
for (var kk in peta) { if (Object.prototype.hasOwnProperty.call(peta, kk)) kunci.push(kk); }
kunci.sort(function(a, b) { return a.localeCompare(b, 'id', { numeric: true }); });
var h = '';
for (var j = 0; j < kunci.length; j++) h += monChip(kunci[j], peta[kunci[j]]);
if (tanpa) h += monChip('Tanpa kelas', tanpa, true);
if (!ps.s) cat.push('Belum ada data peserta.'); else if (tanpa) cat.push(tanpa + ' siswa belum punya kelas.');
return { ok: !cat.length, isi: '<div class="mon-chips">' + h + '</div>', cat: cat };
}

function monBangunRuang(ps) {
if (ps === 'gagal') return monGagalHasil();
if (!ps) return null;
var peta = ps.ruang || {}, tanpa = ps.ruangTanpa, cat = [], kunci = [];
for (var kk in peta) { if (Object.prototype.hasOwnProperty.call(peta, kk)) kunci.push(parseInt(kk, 10)); }
kunci.sort(function(a, b) { return a - b; });
var h = '';
for (var j = 0; j < kunci.length; j++) h += monChip('Ruang ' + kunci[j], peta[kunci[j]]);
if (tanpa) h += monChip('Tanpa ruang', tanpa, true);
if (!ps.s) cat.push('Belum ada data peserta.'); else if (tanpa) cat.push(tanpa + ' siswa belum punya nomor ruang.');
return { ok: !cat.length, isi: '<div class="mon-chips">' + h + '</div>', cat: cat };
}

function monBangunMapel() {
if (monGagal.mapel) return monGagalHasil();
var dm = monData.mapel; if (dm === undefined) return null;
var h = '', cat = [];
for (var i = 0; i < ASSESSMENT_TYPES.length; i++) {
var j = ASSESSMENT_TYPES[i], r = dm[j] || { m: 0, l: 0, belum: [], yatim: 0 };
var ok = r.m > 0 && !r.belum.length && !r.yatim;
if (!r.m) cat.push(j + ': belum ada mata pelajaran.');
if (r.belum.length) cat.push(j + ': link belum diisi untuk ' + monSebut(r.belum) + '.');
if (r.yatim) cat.push(j + ': ' + r.yatim + ' link tanpa mata pelajaran.');
h += '<div class="mon-baris"><span class="mon-baris-nama">' + esc(j) + '</span><span class="mon-baris-nilai"><b>' + r.m + '</b> mapel &middot; <b>' + r.l + '</b> link</span><i class="fa-solid ' + (ok ? 'fa-circle-check text-emerald-500' : 'fa-circle-xmark text-red-500') + '"></i></div>';
}
return { ok: !cat.length, isi: h, cat: cat };
}

function monBangunDok(k, labelUnggah) {
if (monGagal[k]) return monGagalHasil();
var d = monData[k]; if (d === undefined) return null;
var n = d.n, u = d.u, cat = [];
if (!n) cat.push('Belum ada ' + (k === 'ba' ? 'berita acara' : 'daftar hadir') + ' tersimpan.'); else if (u < n) cat.push((n - u) + ' belum diunggah.');
return { ok: !cat.length, isi: '<div class="mon-angka-grid">' + monAngka(n, 'Tersimpan', !n) + monAngka(u, labelUnggah, n > 0 && u < n) + '</div>', cat: cat };
}

function monKartu(ikon, judul, h) {
var st = h === null ? '<span class="mon-status mon-s-muat"><i class="fa-solid fa-spinner fa-spin"></i> Memeriksa</span>' : (h.ok ? '<span class="mon-status mon-s-valid"><i class="fa-solid fa-circle-check"></i> Valid</span>' : '<span class="mon-status mon-s-cek"><i class="fa-solid fa-triangle-exclamation"></i> Perlu dicek</span>');
var isi = h === null ? '<div class="mon-muat"><i class="fa-solid fa-spinner fa-spin"></i></div>' : h.isi;
if (h && h.cat.length) { isi += '<ul class="mon-cat">'; for (var i = 0; i < h.cat.length; i++) isi += '<li>' + esc(h.cat[i]) + '</li>'; isi += '</ul>'; }
return '<div class="mon-kartu"><div class="mon-kepala"><div class="mon-ikon"><i class="fa-solid ' + ikon + '"></i></div><div class="mon-judul">' + judul + '</div>' + st + '</div>' + isi + '</div>';
}

function monRender() {
var el = dkEl('monGrid'), rg = dkEl('monRingkas'); if (!el || !rg) return;
var ps = null;
if (monGagal.peserta) ps = 'gagal';
else if (monData.peserta !== undefined) ps = monData.peserta;
var bagian = [
['fa-chalkboard-user', 'Guru', monBangunGuru()],
['fa-users', 'Peserta', monBangunPeserta(ps)],
['fa-school', 'Kelas', monBangunKelas(ps)],
['fa-door-open', 'Ruang', monBangunRuang(ps)],
['fa-book', 'Mata Pelajaran', monBangunMapel()],
['fa-file-signature', 'Berita Acara', monBangunDok('ba', 'Terunggah')],
['fa-clipboard-list', 'Daftar Hadir', monBangunDok('dh', 'Diunggah')]
];
var h = '', muat = false, buruk = 0;
for (var j = 0; j < bagian.length; j++) {
h += monKartu(bagian[j][0], bagian[j][1], bagian[j][2]);
if (bagian[j][2] === null) muat = true; else if (!bagian[j][2].ok) buruk++;
}
el.innerHTML = h;
if (muat) { rg.className = 'mon-ringkas muat'; rg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memeriksa data...'; }
else if (!buruk) { rg.className = 'mon-ringkas valid'; rg.innerHTML = '<i class="fa-solid fa-circle-check"></i> Semua data valid<small>' + esc(monWaktu) + '</small>'; }
else { rg.className = 'mon-ringkas cek'; rg.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> ' + buruk + ' dari ' + bagian.length + ' bagian perlu dicek<small>' + esc(monWaktu) + '</small>'; }
}

// ==== FITUR DOWNLOAD EXCEL (file .xlsx asli, dibuat langsung di browser tanpa library tambahan) ====
var CRC_TABEL_XLSX = null;
function crc32Xlsx(bytes) {
if (!CRC_TABEL_XLSX) {
CRC_TABEL_XLSX = [];
for (var n = 0; n < 256; n++) {
var c = n;
for (var k = 0; k < 8; k++) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); }
CRC_TABEL_XLSX[n] = c >>> 0;
}
}
var crc = 0xFFFFFFFF;
for (var i = 0; i < bytes.length; i++) { crc = CRC_TABEL_XLSX[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8); }
return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Membuat arsip ZIP (tanpa kompresi) dari daftar {nama, isi(string)}
function buatZipXlsx(berkas) {
var enc = new TextEncoder();
var bagian = [], pusat = [], offset = 0;
function u16(v) { return [v & 255, (v >>> 8) & 255]; }
function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
for (var i = 0; i < berkas.length; i++) {
var nama = enc.encode(berkas[i].nama);
var isi = enc.encode(berkas[i].isi);
var crc = crc32Xlsx(isi);
var header = [].concat(u32(0x04034B50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(isi.length), u32(isi.length), u16(nama.length), u16(0));
var entri = [].concat(u32(0x02014B50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(isi.length), u32(isi.length), u16(nama.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset));
bagian.push(new Uint8Array(header), nama, isi);
pusat.push(new Uint8Array(entri), nama);
offset += header.length + nama.length + isi.length;
}
var ukuranPusat = 0;
for (var p = 0; p < pusat.length; p++) ukuranPusat += pusat[p].length;
var akhir = new Uint8Array([].concat(u32(0x06054B50), u16(0), u16(0), u16(berkas.length), u16(berkas.length), u32(ukuranPusat), u32(offset), u16(0)));
return new Blob(bagian.concat(pusat, [akhir]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function xmlEscXlsx(s) {
return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F  ]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function namaKolomXlsx(i) {
var s = '';
i++;
while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
return s;
}

// baris: array of array berisi teks. Baris pertama = header.
function buatXlsxBlob(baris, namaSheet) {
var jmlKolom = 0, r, c;
for (r = 0; r < baris.length; r++) { if (baris[r].length > jmlKolom) jmlKolom = baris[r].length; }
var lebar = [];
for (c = 0; c < jmlKolom; c++) {
var maks = 6;
for (r = 0; r < baris.length; r++) { var t = String(baris[r][c] === undefined ? '' : baris[r][c]); if (t.length + 2 > maks) maks = t.length + 2; }
lebar.push(Math.min(maks, 45));
}
var sd = '';
for (r = 0; r < baris.length; r++) {
sd += '<row r="' + (r + 1) + '">';
for (c = 0; c < baris[r].length; c++) {
var ref = namaKolomXlsx(c) + (r + 1);
var teks = String(baris[r][c] === null || baris[r][c] === undefined ? '' : baris[r][c]).trim();
if (r === 0) {
sd += '<c r="' + ref + '" s="1" t="inlineStr"><is><t>' + xmlEscXlsx(teks) + '</t></is></c>';
} else if (/^-?(0|[1-9][0-9]*)([.,][0-9]+)?$/.test(teks)) {
sd += '<c r="' + ref + '" s="3"><v>' + teks.replace(',', '.') + '</v></c>';
} else {
sd += '<c r="' + ref + '" s="2" t="inlineStr"><is><t xml:space="preserve">' + xmlEscXlsx(teks) + '</t></is></c>';
}
}
sd += '</row>';
}
var cols = '';
for (c = 0; c < jmlKolom; c++) cols += '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + lebar[c] + '" customWidth="1"/>';
var akhirRef = namaKolomXlsx(Math.max(jmlKolom, 1) - 1) + Math.max(baris.length, 1);
var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
var sheet = X + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:' + akhirRef + '"/>' +
'<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
'<sheetFormatPr defaultRowHeight="15"/><cols>' + cols + '</cols><sheetData>' + sd + '</sheetData></worksheet>';
var styles = X + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
'<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
'<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2563EB"/><bgColor indexed="64"/></patternFill></fill></fills>' +
'<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FF94A3B8"/></left><right style="thin"><color rgb="FF94A3B8"/></right><top style="thin"><color rgb="FF94A3B8"/></top><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border></borders>' +
'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
'<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>' +
'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs>' +
'<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
var nama = String(namaSheet || 'Sheet1').replace(/[\\\/\?\*\[\]:]/g, ' ').substring(0, 31);
var berkas = [
{ nama: '[Content_Types].xml', isi: X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
{ nama: '_rels/.rels', isi: X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
{ nama: 'xl/workbook.xml', isi: X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + xmlEscXlsx(nama) + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
{ nama: 'xl/_rels/workbook.xml.rels', isi: X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
{ nama: 'xl/styles.xml', isi: styles },
{ nama: 'xl/worksheets/sheet1.xml', isi: sheet }
];
return buatZipXlsx(berkas);
}

function exportTableToExcel(tableID, filename){
var input = document.getElementById('searchHasilAdmin');
var originalSearch = input.value;
input.value = '';
filterTableCustom();

var tabel = document.getElementById(tableID);
var baris = [];
var trHead = tabel.tHead && tabel.tHead.rows[0];
if (trHead) {
var h = [];
for (var i = 0; i < trHead.cells.length; i++) h.push(trHead.cells[i].innerText.trim());
baris.push(h);
}
var trs = tabel.tBodies[0] ? tabel.tBodies[0].rows : [];
for (var r = 0; r < trs.length; r++) {
if (trs[r].style.display === 'none') continue;
var b = [];
for (var k = 0; k < trs[r].cells.length; k++) b.push(trs[r].cells[k].innerText.trim());
baris.push(b);
}
input.value = originalSearch;
filterTableCustom();

if (baris.length < 2) { showToast("Tidak ada data untuk diunduh.", "error"); return; }
var fname = (filename ? filename : 'excel_data') + '.xlsx';
var blob = buatXlsxBlob(baris, 'Hasil Ujian');
if (navigator.msSaveOrOpenBlob) { navigator.msSaveOrOpenBlob(blob, fname); showToast("Berhasil diunduh!", "success"); return; }
var url = window.URL.createObjectURL(blob);
var a = document.createElement('a');
a.href = url; a.download = fname; a.style.display = 'none';
document.body.appendChild(a); a.click(); document.body.removeChild(a);
setTimeout(function() { window.URL.revokeObjectURL(url); }, 4000);
showToast("Berhasil diunduh!", "success");
}

// ========================================================
// MENU: BELUM MENGERJAKAN (PARSER EKSTRA TANGGUH & DROPDOWN)
// ========================================================
function loadBelumMengerjakan() {
showLoading(true);
if (typeof google === 'undefined' || !google.script) {
showLoading(false); showToast("Error: Google Apps Script API tidak terdeteksi.", "error"); return;
}
google.script.run
.withSuccessHandler(function(response) {
showLoading(false);
if (response.status === 'error') { showToast(response.message, "error"); return; }

var rawData = response.data || [];
if(rawData.length === 0 || (rawData[0] && rawData[0][0] && rawData[0][0].toString().indexOf('#ERROR') !== -1) || (rawData[0] && rawData[0][0] && rawData[0][0].toString().toLowerCase().indexOf('loading') !== -1)) {
document.getElementById('belumMengerjakanContainer').innerHTML = '<div class="flex flex-col items-center justify-center h-full text-orange-400 py-10"><i class="fa-solid fa-rotate fa-spin text-4xl mb-3 text-orange-300"></i><p>Data Spreadsheet sedang sinkronisasi. Silakan Segarkan beberapa saat lagi.</p></div>';
return;
}

var headers = rawData[0];
var kelasIdx = 0;
var mapelCols = [];

for (var i=0; i<headers.length; i++) {
if (headers[i].toLowerCase().indexOf('kelas') !== -1) { kelasIdx = i; break; }
}

for(var i=0; i<headers.length; i++) {
if (i === kelasIdx) continue;
var h = headers[i].trim();
if (!h) continue;
var lowerH = h.toLowerCase();
if (lowerH === 'no' || lowerH === 'no.' || lowerH === 'nomor' || lowerH.indexOf('nama') !== -1 || lowerH === 'nis') continue;
mapelCols.push({ idx: i, name: h });
}

var parsedData = {};
for(var m=0; m<mapelCols.length; m++) { parsedData[mapelCols[m].name] = {}; }

for (var r=1; r<rawData.length; r++) {
var row = rawData[r];
var allEmpty = true;
for(var k=0; k<row.length; k++){ if(row[k].toString().trim() !== '') { allEmpty = false; break; } }
if (allEmpty) continue;

var kls = row[kelasIdx] ? row[kelasIdx].toString().trim().toUpperCase() : "TANPA KELAS";

for(var m=0; m<mapelCols.length; m++) {
var mIdx = mapelCols[m].idx;
var mName = mapelCols[m].name;
var cellVal = row[mIdx] ? row[mIdx].toString().trim() : "";

if (cellVal !== "" && cellVal !== "-" && cellVal !== "0" && cellVal.toLowerCase().indexOf("loading") === -1) {
var rawSiswaList = cellVal.split(/\n|,/);
for(var s=0; s<rawSiswaList.length; s++) {
var namaSiswa = rawSiswaList[s].trim();
if(namaSiswa && namaSiswa !== "-" && namaSiswa !== "0") {
if (!parsedData[mName][kls]) parsedData[mName][kls] = [];
parsedData[mName][kls].push(namaSiswa);
}
}
}
}
}

globalBelumData = parsedData;
var filterSelect = document.getElementById('filterMapelBelum');
filterSelect.innerHTML = '<option value="">-- Pilih Mata Pelajaran --</option>';
// Memastikan semua mapel dari header masuk ke dropdown (meski tidak ada siswa yang belum mengerjakan)
var mapelKeys = [];
for (var m=0; m<mapelCols.length; m++) { mapelKeys.push(mapelCols[m].name); }
mapelKeys.sort();

if (mapelKeys.length > 0) {
for (var i = 0; i < mapelKeys.length; i++) { filterSelect.innerHTML += '<option value="' + mapelKeys[i] + '">' + mapelKeys[i] + '</option>'; }
filterSelect.value = mapelKeys[0];
} else {
filterSelect.innerHTML = '<option value="">Data Kosong</option>';
}
renderBelumMengerjakanUI();
})
.withFailureHandler(function() { showLoading(false); showToast("Gagal mengambil data belum mengerjakan.", "error"); })
.getBelumMengerjakanData();
}

function renderBelumMengerjakanUI() {
var container = document.getElementById('belumMengerjakanContainer');
var mapelAktif = document.getElementById('filterMapelBelum').value;
var asesmenAktif = document.getElementById('filterAsesmenBelum').value;

if (!mapelAktif || !globalBelumData[mapelAktif]) {
container.innerHTML = '<div class="flex flex-col items-center justify-center h-full text-slate-400 py-10"><i class="fa-solid fa-clipboard-list text-4xl mb-3 text-slate-300"></i><p>Pilih mata pelajaran atau data kosong.</p></div>';
return;
}

var countKelas = 0;
var html = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">';
var kelasKeys = [];
for (var k in globalBelumData[mapelAktif]) { if (globalBelumData[mapelAktif].hasOwnProperty(k)) kelasKeys.push(k); }
kelasKeys.sort();

for (var i = 0; i < kelasKeys.length; i++) {
var kelas = kelasKeys[i];
var isMatch = true;
if (asesmenAktif !== "Semua") {
if (asesmenAktif === "SAS KELAS 7" && kelas.indexOf("7") === -1) isMatch = false;
else if (asesmenAktif === "SAS KELAS 8" && kelas.indexOf("8") === -1) isMatch = false;
else if ((asesmenAktif === "USP" || asesmenAktif === "SAS KELAS 9") && kelas.indexOf("9") === -1) isMatch = false;
}

if (isMatch && globalBelumData[mapelAktif][kelas] && globalBelumData[mapelAktif][kelas].length > 0) {
countKelas++;
var listSiswa = globalBelumData[mapelAktif][kelas];
var count = listSiswa.length;
var uniqueId = 'acc_' + mapelAktif.replace(/[^a-zA-Z0-9]/g, '') + '_' + kelas.replace(/[^a-zA-Z0-9]/g, '');

var listHTML = '<ul id="siswa_list_' + uniqueId + '" class="px-4 py-2">';
for (var j = 0; j < listSiswa.length; j++) {
listHTML += '<li class="py-2 border-b border-slate-100 last:border-0 text-sm md:text-base text-slate-700 flex items-center gap-2"><i class="fa-solid fa-circle-xmark text-rose-400 text-xs"></i> ' + listSiswa[j] + '</li>';
}
listHTML += '</ul>';

html += '<div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-fit">' +
'<div class="w-full bg-white p-4 flex items-center justify-between border-b border-slate-100">' +
'<button onclick="toggleMapelDetail(\'' + uniqueId + '\')" class="text-left flex-1 pr-2 outline-none group">' +
'<h4 class="font-bold text-slate-800 text-sm md:text-base leading-tight mb-1 truncate group-hover:text-blue-600 transition">Kelas ' + kelas + '</h4>' +
'<span class="inline-block bg-rose-100 text-rose-700 text-[10px] md:text-xs px-2 py-0.5 rounded-md font-bold">' + count + ' Siswa Belum</span>' +
'</button>' +
'<div class="flex items-center gap-2">' +
'<button onclick="salinBelumSiswa(\'' + uniqueId + '\')" class="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition" title="Salin daftar nama"><i class="fa-regular fa-copy"></i></button>' +
'<button onclick="toggleMapelDetail(\'' + uniqueId + '\')" class="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0 outline-none hover:bg-slate-200 transition"><i class="fa-solid fa-chevron-down chevron-icon" id="icon_' + uniqueId + '"></i></button>' +
'</div>' +
'</div>' +
'<div id="' + uniqueId + '" class="accordion-content bg-slate-50/50">' + listHTML + '</div>' +
'</div>';
}
}

html += '</div>';
if (countKelas === 0) {
container.innerHTML = '<div class="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl text-center font-semibold"><i class="fa-solid fa-check-double mr-2"></i>Hebat! Seluruh siswa pada kategori yang Anda pilih telah menyelesaikan ujian ini.</div>';
} else {
container.innerHTML = html;
}
}

// =========================================================================
// MENU: HASIL UJIAN (WARNA OTOMATIS CERDAS & PENERAPAN KETAT)
// =========================================================================
function loadHasilUjian() {
showLoading(true); var thead = document.getElementById('hasilTableHeader'); var tbody = document.getElementById('hasilTableBody'); thead.innerHTML = ''; tbody.innerHTML = ''; document.getElementById('searchHasilAdmin').value = '';
google.script.run
.withSuccessHandler(function(response) {
showLoading(false);
if (response.status === 'error') { tbody.innerHTML = '<tr><td class="px-6 py-16 text-center text-red-500 font-medium"><i class="fa-solid fa-triangle-exclamation text-4xl mb-3 text-red-300 block"></i>' + response.message + '</td></tr>'; return; }
var data = response.data;

if (!data || data.length === 0) { tbody.innerHTML = '<tr><td class="px-6 py-16 text-center text-slate-500"><i class="fa-solid fa-box-open text-4xl mb-3 text-slate-300 block"></i>Belum ada data hasil ujian.</td></tr>'; return; }
if(data.length > 0 && data[0][0] && data[0][0].toString().indexOf('#ERROR') !== -1) {
tbody.innerHTML = '<tr><td class="px-6 py-16 text-center text-orange-500 font-medium"><i class="fa-solid fa-rotate text-4xl mb-3 text-orange-300 block fa-spin"></i>Data Spreadsheet masih memuat dari Importrange. Silakan klik Segarkan beberapa saat lagi.</td></tr>';
return;
}

var headers = data[0];
var trHead = '<tr><th class="px-3 py-3 font-semibold border-r border-blue-500/40 whitespace-nowrap w-10 text-center tracking-wide">No</th>';

var identityCols = []; var namaIdx = -1; var noColIdx = -1;
headers.forEach(function(h, idx) {
trHead += '<th class="px-3 py-3 font-semibold border-r border-blue-500/40 whitespace-nowrap tracking-wide">' + h + '</th>';
var lowerH = h.toLowerCase().trim();
if (lowerH.indexOf('nama') !== -1) namaIdx = idx;
if (lowerH === 'no' || lowerH === 'no.' || lowerH === 'nomor') noColIdx = idx;

var isIdentity = false;
var idKws = ['no', 'kode', 'kelas', 'nama', 'nis', 'waktu', 'timestamp', 'tahun', 'semester', 'ajaran', 'peserta', 'token', 'email'];
for(var k=0; k<idKws.length; k++){ if (lowerH.indexOf(idKws[k]) !== -1 || lowerH === '') { isIdentity = true; break; } }
identityCols[idx] = isIdentity;
});
trHead += '</tr>'; thead.innerHTML = trHead;
if(data.length === 1) { tbody.innerHTML = '<tr><td colspan="' + (headers.length + 1) + '" class="px-6 py-8 text-center text-slate-400 italic border border-slate-200">Hanya ada header, belum ada respon masuk.</td></tr>'; return; }

var htmlBaris = '';
for (var i = 1; i < data.length; i++) {
var row = data[i];
var allEmpty = true;
for(var k=0; k<row.length; k++){ if(row[k].toString().trim() !== '') { allEmpty = false; break; } }
if(allEmpty) continue;

var isSummaryRow = false;
if (noColIdx !== -1 && row[noColIdx]) {
var noVal = row[noColIdx].toString().trim();
if (noVal !== "" && isNaN(parseInt(noVal))) { isSummaryRow = true; }
}
if (!isSummaryRow && namaIdx !== -1 && row[namaIdx]) {
var nmLower = row[namaIdx].toString().toLowerCase().trim();
if (nmLower === 'rata-rata' || nmLower === 'rata rata' || nmLower === 'rata' ||
nmLower === 'tertinggi' || nmLower === 'terendah' ||
nmLower === 'nilai tertinggi' || nmLower === 'nilai terendah' ||
nmLower === 'jumlah') {
isSummaryRow = true;
}
}

var trBody = '<tr class="hover:bg-slate-100 transition-colors border-b border-slate-200">';
trBody += '<td class="px-3 py-3 border-r border-slate-200 text-center text-slate-500 font-bold bg-slate-50">' + i + '</td>';

row.forEach(function(cell, idx) {
var cellValue = cell ? cell.toString().trim() : '';
var lowerVal = cellValue.toLowerCase();
var isErr = false;
var errs = ['#error!', '#n/a', '#ref!', '#value!', 'loading...'];
for(var e=0; e<errs.length; e++) { if(lowerVal.indexOf(errs[e]) !== -1) { isErr = true; break; } }

if (identityCols[idx]) {
var dispVal = (cellValue === '' || isErr) ? '-' : cellValue;
var bColor = (idx === namaIdx && !isSummaryRow) ? 'font-semibold text-slate-800 bg-white' : 'text-slate-600 bg-slate-50/50';
trBody += '<td class="px-3 py-3 border-r border-slate-200 whitespace-nowrap ' + bColor + '">' + dispVal + '</td>';
}
else {
if (isSummaryRow) {
trBody += '<td class="px-3 py-3 border-r border-slate-200 whitespace-nowrap text-center font-bold bg-slate-200">' + (cellValue || '-') + '</td>';
} else if (cellValue === '' || cellValue === '-' || isErr) {
trBody += '<td class="px-3 py-3 border-r border-slate-200 text-slate-400 whitespace-nowrap text-center">-</td>';
} else {
var num = parseFloat(cellValue.replace(',', '.'));
var colorClass = "text-slate-700 bg-white";
if (!isNaN(num) && cellValue !== "") {
if (num >= 0 && num <= 50) colorClass = "bg-red-100 text-red-700 font-bold border-b border-red-200";
else if (num > 50 && num <= 80) colorClass = "bg-orange-100 text-orange-700 font-bold border-b border-orange-200";
else if (num > 80 && num <= 90) colorClass = "bg-emerald-100 text-emerald-700 font-bold border-b border-emerald-200";
else if (num > 90 && num <= 100) colorClass = "bg-blue-100 text-blue-700 font-bold border-b border-blue-200";
}
trBody += '<td class="px-3 py-3 border-r border-slate-200 whitespace-nowrap text-center ' + colorClass + '">' + cellValue + '</td>';
}
}
});
trBody += '</tr>'; htmlBaris += trBody;
}
tbody.innerHTML += htmlBaris;
filterTableCustom();
}).withFailureHandler(function() { showLoading(false); showToast("Gagal menarik data.", "error"); }).getHasilUjian();
}

// ===============================================
// MENU: ANALISIS CERDAS GURU
// ===============================================
function loadAnalisisData() {
showLoading(true);
document.getElementById('avgSchoolText').innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i>';
document.getElementById('avg7Text').innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i>';
document.getElementById('avg8Text').innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i>';
document.getElementById('avg9Text').innerHTML = '<i class="fa-solid fa-spinner fa-spin text-sm"></i>';

if (typeof google === 'undefined' || !google.script) { showLoading(false); showToast("Error: Google API tidak terdeteksi.", "error"); return; }

google.script.run
.withSuccessHandler(function(response) {
showLoading(false);
if (response.status === 'error') { showToast(response.message, "error"); return; }
var data = response.data;
if (!data || data.length < 2 || (data[0] && data[0][0] && data[0][0].toString().indexOf('#ERROR') !== -1)) {
showToast("Data sedang memuat atau kosong.", "error"); return;
}

var headers = data[0];
var subjectIndices = []; var studentNameIndex = -1; var classIndex = -1; var noColIdx = -1;
for (var i = 0; i < headers.length; i++) {
var h = headers[i]; var lowerH = h.toLowerCase().trim();
if (lowerH.indexOf('nama') !== -1) studentNameIndex = i;
if (lowerH.indexOf('kelas') !== -1) classIndex = i;
if (lowerH === 'no' || lowerH === 'no.' || lowerH === 'nomor') noColIdx = i;

var isIdentity = false;
if (lowerH === '' ||
lowerH.indexOf('nama') !== -1 ||
lowerH.indexOf('kelas') !== -1 ||
lowerH.indexOf('nis') !== -1 ||
lowerH === 'no' || lowerH === 'no.' || lowerH === 'nomor' ||
lowerH.indexOf('waktu') !== -1 || lowerH.indexOf('timestamp') !== -1 ||
lowerH.indexOf('tertinggi') !== -1 || lowerH.indexOf('terendah') !== -1 ||
lowerH.indexOf('rata') !== -1 || lowerH.indexOf('jumlah') !== -1 ||
lowerH.indexOf('email') !== -1 || lowerH.indexOf('token') !== -1 || lowerH.indexOf('peserta') !== -1) {
isIdentity = true;
}
if (!isIdentity) subjectIndices.push(i);
}
if (subjectIndices.length === 0) { showToast("Tidak ada kolom nilai.", "error"); return; }

var allStudents = [];
var sumSekolah = 0, countSekolah = 0;
var sum7 = 0, count7 = 0;
var sum8 = 0, count8 = 0;
var sum9 = 0, count9 = 0;

for (var i = 1; i < data.length; i++) {
var row = data[i];
var isSummary = false;

if (noColIdx !== -1 && row[noColIdx]) {
var noVal = row[noColIdx].toString().trim();
if (noVal !== "" && isNaN(parseInt(noVal))) { isSummary = true; }
}
if (!isSummary && studentNameIndex !== -1 && row[studentNameIndex]) {
var nmLower = row[studentNameIndex].toString().toLowerCase().trim();
if (nmLower === 'rata-rata' || nmLower === 'rata rata' || nmLower === 'rata' ||
nmLower === 'tertinggi' || nmLower === 'terendah' ||
nmLower === 'nilai tertinggi' || nmLower === 'nilai terendah' ||
nmLower === 'jumlah') {
isSummary = true;
}
}

var allEmpty = true;
for(var k=0; k<row.length; k++){ if(row[k].toString().trim() !== '') { allEmpty = false; break; } }
if (isSummary || allEmpty) continue;

var kelasVal = classIndex !== -1 && row[classIndex] ? row[classIndex].toString().toUpperCase() : "";
var nameVal = studentNameIndex !== -1 && row[studentNameIndex] ? row[studentNameIndex].toString() : "Siswa " + i;

var studentSum = 0; var studentCount = 0;
var studentMapelScores = {};

for (var j = 0; j < subjectIndices.length; j++) {
var idx = subjectIndices[j];
var numVal = parseFloat(row[idx].toString().replace(',', '.'));
if (!isNaN(numVal)) {
studentSum += numVal; studentCount++;
studentMapelScores[idx] = numVal;
}
}

if (studentCount > 0) {
var avg = studentSum / studentCount;
sumSekolah += avg; countSekolah++;

if (kelasVal.indexOf("7") !== -1) { sum7 += avg; count7++; }
if (kelasVal.indexOf("8") !== -1) { sum8 += avg; count8++; }
if (kelasVal.indexOf("9") !== -1) { sum9 += avg; count9++; }

allStudents.push({ name: nameVal, kelas: kelasVal, avg: avg, scores: studentMapelScores });
}
}

document.getElementById('avgSchoolText').innerText = countSekolah > 0 ? (sumSekolah/countSekolah).toFixed(2) : "0";
document.getElementById('avg7Text').innerText = count7 > 0 ? (sum7/count7).toFixed(2) : "-";
document.getElementById('avg8Text').innerText = count8 > 0 ? (sum8/count8).toFixed(2) : "-";
document.getElementById('avg9Text').innerText = count9 > 0 ? (sum9/count9).toFixed(2) : "-";

var filterAsesmen = document.getElementById('filterAsesmenAnalisis').value;
var filteredStudents = [];
var subjectTotals = {};
for (var i = 0; i < subjectIndices.length; i++) {
subjectTotals[subjectIndices[i]] = { sum: 0, count: 0, name: headers[subjectIndices[i]] };
}

for (var s = 0; s < allStudents.length; s++) {
var st = allStudents[s];
var matchAsesmen = true;
if (filterAsesmen !== "Semua") {
if (filterAsesmen === "SAS KELAS 7" && st.kelas.indexOf("7") === -1) matchAsesmen = false;
else if (filterAsesmen === "SAS KELAS 8" && st.kelas.indexOf("8") === -1) matchAsesmen = false;
else if ((filterAsesmen === "USP" || filterAsesmen === "SAS KELAS 9") && st.kelas.indexOf("9") === -1) matchAsesmen = false;
}
if (matchAsesmen) {
filteredStudents.push(st);
for (var idxStr in st.scores) {
if (st.scores.hasOwnProperty(idxStr)) {
subjectTotals[idxStr].sum += st.scores[idxStr]; subjectTotals[idxStr].count++;
}
}
}
}

var subjectAverages = [];
for (var idxStr2 in subjectTotals) {
if (subjectTotals.hasOwnProperty(idxStr2)) {
var t = subjectTotals[idxStr2];
// Mencegah error jika count 0, tetap tampilkan 0
subjectAverages.push({ name: t.name, avg: t.count > 0 ? parseFloat((t.sum / t.count).toFixed(2)) : 0 });
}
}

subjectAverages.sort(function(a, b) { return b.avg - a.avg; });
filteredStudents.sort(function(a, b) { return b.avg - a.avg; });
var top10 = filteredStudents.slice(0, 10);
var bottom10 = filteredStudents.slice().reverse().slice(0, 10);

renderChart('chartMapel', chartMapelInstance, subjectAverages.map(function(s){ return s.name; }), subjectAverages.map(function(s){ return s.avg; }), 'Rata-rata Mapel', '#6366f1');
renderChart('chartTop10', chartTop10Instance, top10.map(function(s){ return s.name + ' (' + s.kelas + ')'; }), top10.map(function(s){ return parseFloat(s.avg.toFixed(2)); }), 'Rata-rata Siswa', '#f59e0b');
renderChart('chartBottom10', chartBottom10Instance, bottom10.map(function(s){ return s.name + ' (' + s.kelas + ')'; }), bottom10.map(function(s){ return parseFloat(s.avg.toFixed(2)); }), 'Rata-rata Siswa', '#ef4444');
}).withFailureHandler(function() { showLoading(false); showToast("Gagal menarik data.", "error"); document.getElementById('avgSchoolText').innerText = "Err"; }).getHasilUjian();
}

// Chart.js hanya dimuat saat halaman Analisis dibuka (tidak lagi dimuat oleh semua siswa di <head>)
var chartJsMemuat = false, chartJsAntrean = [];
function muatChartJs(berhasil, gagal) {
if (typeof Chart !== 'undefined') { berhasil(); return; }
chartJsAntrean.push({ ok: berhasil, gagal: gagal });
if (chartJsMemuat) return;
chartJsMemuat = true;
var sc = document.createElement('script');
sc.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.js';
function selesai(sukses) { chartJsMemuat = false; var a = chartJsAntrean; chartJsAntrean = []; for (var i = 0; i < a.length; i++) { if (sukses) a[i].ok(); else a[i].gagal(); } }
sc.onload = function() { selesai(typeof Chart !== 'undefined'); };
sc.onerror = function() { if (sc.parentNode) sc.parentNode.removeChild(sc); selesai(false); };
document.head.appendChild(sc);
}
function renderChart(canvasId, instanceVar, labels, data, labelName, color) {
if (typeof Chart === 'undefined') {
muatChartJs(function() { renderChart(canvasId, instanceVar, labels, data, labelName, color); },
function() { showToast("Gagal memuat pustaka grafik. Periksa koneksi lalu buka menu Analisis lagi.", "error"); });
return;
}
var ctx = document.getElementById(canvasId).getContext('2d');
if (canvasId === 'chartMapel' && chartMapelInstance) chartMapelInstance.destroy(); if (canvasId === 'chartTop10' && chartTop10Instance) chartTop10Instance.destroy(); if (canvasId === 'chartBottom10' && chartBottom10Instance) chartBottom10Instance.destroy();
var config = { type: 'bar', data: { labels: labels, datasets: [{ label: labelName, data: data, backgroundColor: color + 'CC', borderColor: color, borderWidth: 1, borderRadius: 4 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100, grid: { color: '#f1f5f9' } }, x: { ticks: { maxRotation: 45, minRotation: 45, font: { size: 10 } }, grid: { display: false } } } } };
var newChart = new Chart(ctx, config);
if (canvasId === 'chartMapel') chartMapelInstance = newChart; if (canvasId === 'chartTop10') chartTop10Instance = newChart; if (canvasId === 'chartBottom10') chartBottom10Instance = newChart;
}

// ==========================================
// DAFTAR NILAI TERTINGGI (data sheet "Tertinggi") - tampil di bawah grafik Analisis
// Hemat sinyal: data baru diunduh saat bagian ini terlihat di layar, hanya untuk kelas yang dipilih,
// lalu disimpan di memori. Bila masih baru (<= 60 detik) tidak diunduh ulang. Bila sudah lama,
// data lama langsung tampil dan diperbarui diam-diam di latar belakang.
// ==========================================
var tertCache = {};
var tertSedangMuat = {};
var tertUmurMaks = 60000;
var tertPengamat = null;

function tertEl(id) { return document.getElementById(id); }
function tertEsc(s) {
return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function tertPasang() {
var wadah = tertEl('tertinggiSection');
if (!wadah || tertPengamat) return;
if (typeof IntersectionObserver === 'undefined') {
tertEl('tertIsi').innerHTML = '<div class="p-6 text-center"><button type="button" onclick="tertMuat(true)" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">Muat Daftar</button></div>';
return;
}
tertPengamat = new IntersectionObserver(function(entri) {
for (var i = 0; i < entri.length; i++) { if (entri[i].isIntersecting) { tertMuat(false); break; } }
}, { rootMargin: '100px' });
tertPengamat.observe(wadah);
}

function tertPesan(html, ulang) {
tertEl('tertJudul').textContent = '';
tertEl('tertSub').textContent = '';
tertEl('tertIsi').innerHTML = '<div class="p-6 text-center text-slate-400 text-sm">' + html + (ulang ? '<div class="mt-3"><button type="button" onclick="tertMuat(true)" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">Coba lagi</button></div>' : '') + '</div>';
}

function tertGantiKelas() {
tertMuat(false);
}

function tertMuat(paksa) {
var kelas = tertEl('tertKelas').value;
var c = tertCache[kelas];
if (c) { tertIsiPilihan(c.d); tertTampil(); }
if (c && !paksa && (Date.now() - c.t) < tertUmurMaks) return;
if (tertSedangMuat[kelas]) return;
if (!window.google || !google.script) { if (!c) tertPesan('Koneksi ke server tidak tersedia.', true); return; }
if (!c) {
tertEl('tertRombel').innerHTML = '<option value="Semua">Semua</option>';
tertPesan('<i class="fa-solid fa-spinner fa-spin mr-2"></i>Memuat daftar nilai tertinggi...', false);
}
tertSedangMuat[kelas] = true;
google.script.run
.withSuccessHandler(function(res) {
tertSedangMuat[kelas] = false;
if (!res || res.status !== 'success' || !res.data) {
if (!tertCache[kelas] && tertEl('tertKelas').value === kelas) tertPesan(tertEsc(res && res.message ? res.message : 'Data tidak tersedia.'), true);
return;
}
tertCache[kelas] = { t: Date.now(), d: res.data };
if (tertEl('tertKelas').value === kelas) { tertIsiPilihan(res.data); tertTampil(); }
})
.withFailureHandler(function() {
tertSedangMuat[kelas] = false;
if (!tertCache[kelas] && tertEl('tertKelas').value === kelas) tertPesan('Gagal memuat. Periksa sinyal Anda.', true);
})
.getDataTertinggi(kelas);
}

function tertIsiPilihan(d) {
var sr = tertEl('tertRombel'), sm = tertEl('tertMapel');
var r0 = sr.value, m0 = sm.value, i, h;
h = '<option value="Semua">Semua</option>';
for (i = 0; i < d.rombel.length; i++) h += '<option value="' + tertEsc(d.rombel[i]) + '">' + tertEsc(d.rombel[i]) + '</option>';
sr.innerHTML = h;
h = '<option value="Semua">Semua</option>';
for (i = 0; i < d.mapel.length; i++) h += '<option value="' + tertEsc(d.mapel[i]) + '">' + tertEsc(d.mapel[i]) + '</option>';
sm.innerHTML = h;
sr.value = r0; if (sr.value !== r0) sr.value = 'Semua';
sm.value = m0; if (sm.value !== m0) sm.value = 'Semua';
}

function tertTampil() {
var kelas = tertEl('tertKelas').value;
var c = tertCache[kelas];
if (!c) return;
var d = c.d, rombel = tertEl('tertRombel').value, mapel = tertEl('tertMapel').value;
var kunci = rombel === 'Semua' ? 'ALL' : rombel;
var daftar = mapel === 'Semua' ? d.rata[kunci] : (d.per[mapel] ? d.per[mapel][kunci] : null);
daftar = daftar || [];
var tg = new Date(c.t);
tertEl('tertJudul').textContent = (mapel === 'Semua' ? 'Rata-rata Semua Mapel' : mapel) + ' - ' + (rombel === 'Semua' ? 'Gabungan Kelas ' + kelas : 'Rombel ' + rombel);
tertEl('tertSub').textContent = 'Diperbarui ' + ('0' + tg.getHours()).slice(-2) + '.' + ('0' + tg.getMinutes()).slice(-2);
if (!daftar.length) { tertEl('tertIsi').innerHTML = '<p class="p-6 text-center text-slate-400 text-sm">Belum ada data nilai untuk pilihan ini.</p>'; return; }
var isi = '<table class="w-full text-sm"><thead class="bg-slate-50 text-slate-500 text-[11px] uppercase"><tr><th class="px-3 py-2 text-center w-10">No</th><th class="px-3 py-2 text-left">Nama</th><th class="px-3 py-2 text-center">Kelas</th><th class="px-3 py-2 text-right">Nilai</th></tr></thead><tbody>';
for (var i = 0; i < daftar.length; i++) {
var it = daftar[i];
var no = i < 3 ? '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">' + (i + 1) + '</span>' : '<span class="text-xs text-slate-500">' + (i + 1) + '</span>';
isi += '<tr class="border-t border-slate-100"><td class="px-3 py-2 text-center">' + no + '</td><td class="px-3 py-2 text-slate-700">' + tertEsc(it[0]) + '</td><td class="px-3 py-2 text-center text-slate-500">' + tertEsc(it[2] || (rombel === 'Semua' ? '' : rombel)) + '</td><td class="px-3 py-2 text-right font-bold text-slate-800">' + tertEsc(it[1]) + '</td></tr>';
}
tertEl('tertIsi').innerHTML = isi + '</tbody></table>';
}

tertPasang();

// ==========================================
// BAGIAN BAWAH (FUNGSI PENDUKUNG)
// ==========================================
function normalisasiBarisPeserta(data) {
var hasil = [];
for (var i = 0; i < (data ? data.length : 0); i++) {
var r = data[i] || [];
hasil.push([
(r[0] === null || r[0] === undefined) ? '' : String(r[0]),
(r[1] === null || r[1] === undefined) ? '' : String(r[1]),
(r[2] === null || r[2] === undefined) ? '' : String(r[2]),
(r[3] === null || r[3] === undefined) ? '' : String(r[3]),
(r[4] === null || r[4] === undefined) ? '' : String(r[4]),
(r[5] === null || r[5] === undefined) ? '' : String(r[5])
]);
}
return hasil;
}

function loadAdminPesertaData() { showLoading(true); google.script.run.withSuccessHandler(function(data) { showLoading(false); listPesertaAdmin = normalisasiBarisPeserta(data); if(listPesertaAdmin.length === 0) listPesertaAdmin = [['', '', '', '', '', '']]; renderTabelPeserta(); }).withFailureHandler(function(err) { showLoading(false); showToast("Gagal memuat data peserta", "error"); }).getSemuaDataPeserta(); }

function renderTabelPeserta() {
var tbody = document.getElementById('pesertaTableBody');
tbody.innerHTML = '';
for (var index = 0; index < listPesertaAdmin.length; index++) {
(function(idx) {
var row = listPesertaAdmin[idx];
var tr = document.createElement('tr');
tr.className = "hover:bg-slate-50 transition-colors border-b border-slate-100";
tr.innerHTML = '<td class="px-2 py-1.5 text-center text-slate-500 font-bold border-r border-slate-200">' + (idx + 1) + '</td>' +
'<td class="px-2 py-1.5 border-r border-slate-200"><input type="text" value="' + escapeHtmlAttr(row[0]) + '" onchange="updateRowPeserta(' + idx + ', 0, this.value)" placeholder="Misal: 9A" class="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs md:text-sm bg-transparent"></td>' +
'<td class="px-2 py-1.5 border-r border-slate-200"><input type="text" value="' + escapeHtmlAttr(row[1]) + '" onchange="updateRowPeserta(' + idx + ', 1, this.value)" placeholder="Nama Lengkap" class="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs md:text-sm bg-transparent"></td>' +
'<td class="px-2 py-1.5 border-r border-slate-200"><input type="text" value="' + escapeHtmlAttr(row[2]) + '" onchange="updateRowPeserta(' + idx + ', 2, this.value)" placeholder="Password" class="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs md:text-sm bg-transparent"></td>' +
'<td class="px-2 py-1.5 border-r border-slate-200"><input type="text" value="' + escapeHtmlAttr(row[3]) + '" onchange="updateRowPeserta(' + idx + ', 3, this.value)" placeholder="Kode Peserta" class="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs md:text-sm bg-transparent"></td>' +
'<td class="px-2 py-1.5 border-r border-slate-200"><input type="text" inputmode="numeric" maxlength="3" value="' + escapeHtmlAttr(row[4]) + '" onchange="updateRowPeserta(' + idx + ', 4, this.value)" placeholder="Ruang" class="w-full px-2 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-xs md:text-sm bg-transparent text-center"></td>' +
'<td id="ttdSelP' + idx + '" class="px-2 py-1.5 border-r border-slate-200 text-center">' + htmlSelTtdPeserta(idx) + '</td>' +
'<td class="px-2 py-1.5 text-center"><button onclick="hapusBarisPeserta(' + idx + ')" class="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition"><i class="fa-solid fa-trash-can"></i></button></td>';
tbody.appendChild(tr);
})(index);
}
}

function updateRowPeserta(index, col, val) { listPesertaAdmin[index][col] = val; }
function tambahBarisPeserta() { listPesertaAdmin.push(['', '', '', '', '', '']); renderTabelPeserta(); var container = document.getElementById('view-admin-peserta').querySelector('.overflow-auto'); setTimeout(function(){ container.scrollTop = container.scrollHeight; }, 100); }
function hapusBarisPeserta(index) { listPesertaAdmin.splice(index, 1); if(listPesertaAdmin.length === 0) listPesertaAdmin.push(['', '', '', '', '', '']); renderTabelPeserta(); }

function normKodeClient(v) {
var k = String(v === null || v === undefined ? '' : v).trim().toUpperCase();
if (/^[0-9]+$/.test(k)) { k = k.replace(/^0+/, ''); if (k === '') k = '0'; }
return k;
}

function isiKodeOtomatis() {
var dipakai = {};
for (var i = 0; i < listPesertaAdmin.length; i++) {
var k = normKodeClient(listPesertaAdmin[i][3]);
if (k) dipakai[k] = true;
}
var jumlah = 0;
for (var j = 0; j < listPesertaAdmin.length; j++) {
var baris = listPesertaAdmin[j];
if (String(baris[3]).trim() === '' && (String(baris[0]).trim() !== '' || String(baris[1]).trim() !== '')) {
var kode = '';
do {
kode = '01';
for (var d = 0; d < 8; d++) { kode += Math.floor(Math.random() * 10); }
} while (dipakai[normKodeClient(kode)]);
dipakai[normKodeClient(kode)] = true;
baris[3] = kode; jumlah++;
}
}
renderTabelPeserta();
showToast(jumlah + " kode peserta dibuat. Klik Simpan untuk menyimpan.", "success");
}

// ==== PASSWORD OTOMATIS: identitas kelas + huruf kapital acak (contoh 9AKQTZ) ====
var PASSWORD_PANJANG_ACAK = 4; // jumlah huruf acak di belakang identitas kelas (ubah angka ini jika ingin lebih panjang)

function acakHurufKapital(panjang) {
var huruf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
var hasil = '';
var buf = null;
if (window.crypto && window.crypto.getRandomValues) { buf = new Uint32Array(panjang); window.crypto.getRandomValues(buf); }
for (var i = 0; i < panjang; i++) {
var n = buf ? buf[i] : Math.floor(Math.random() * 4294967296);
hasil += huruf.charAt(n % huruf.length);
}
return hasil;
}

function isiPasswordOtomatis() {
// kumpulkan semua password yang sudah ada (tanpa membedakan huruf besar/kecil) agar tidak ada yang kembar
var dipakai = {};
for (var i = 0; i < listPesertaAdmin.length; i++) {
var p = String(listPesertaAdmin[i][2]).trim().toUpperCase();
if (p) dipakai[p] = true;
}
var jumlah = 0, tanpaKelas = 0;
for (var j = 0; j < listPesertaAdmin.length; j++) {
var baris = listPesertaAdmin[j];
var kelas = String(baris[0]).replace(/\s+/g, '').toUpperCase();
var adaIsi = (kelas !== '' || String(baris[1]).trim() !== '');
if (String(baris[2]).trim() === '' && adaIsi) {
if (kelas === '') { tanpaKelas++; continue; }
var pass = '';
do {
pass = kelas + acakHurufKapital(PASSWORD_PANJANG_ACAK);
} while (dipakai[pass]);
dipakai[pass] = true;
baris[2] = pass; jumlah++;
}
}
renderTabelPeserta();
var pesan = jumlah + " password dibuat. Klik Simpan untuk menyimpan.";
if (tanpaKelas > 0) pesan += " " + tanpaKelas + " baris dilewati karena Kelas masih kosong.";
showToast(pesan, "success");
}

function simpanDataPesertaAdmin() {
var cleanData = [];
for(var i=0; i<listPesertaAdmin.length; i++){
var r = listPesertaAdmin[i];
if(String(r[0]).trim() !== '' || String(r[1]).trim() !== '') {
var rg = String(r[4] === undefined || r[4] === null ? '' : r[4]).trim();
if (rg !== '') {
if (!/^[0-9]+$/.test(rg) || parseInt(rg, 10) < 1) { showToast("Ruang harus berupa angka (1, 2, 3, ...). Periksa baris: " + (String(r[1]).trim() || String(r[0]).trim()), "error"); return; }
rg = String(parseInt(rg, 10));
}
cleanData.push([String(r[0]).trim(), String(r[1]).trim(), String(r[2]), String(r[3]).trim(), rg, String(r[5] === undefined || r[5] === null ? '' : r[5]).trim()]);
}
}
var sudahAda = {};
for (var c = 0; c < cleanData.length; c++) {
var nk = normKodeClient(cleanData[c][3]);
if (nk) {
if (sudahAda[nk]) { showToast("Kode peserta ganda: " + cleanData[c][3], "error"); return; }
sudahAda[nk] = true;
}
}
var pwTerlihat = {}, pwKembar = 0;
for (var q = 0; q < cleanData.length; q++) {
var pk = String(cleanData[q][2]).trim().toUpperCase();
if (!pk) continue;
if (pwTerlihat[pk]) pwKembar++; else pwTerlihat[pk] = true;
}
showLoading(true);
google.script.run.withSuccessHandler(function() {
showLoading(false);
showToast(pwKembar > 0 ? "Data peserta tersimpan. Perhatian: ada " + pwKembar + " password yang kembar." : "Data peserta berhasil disimpan!", pwKembar > 0 ? "info" : "success");
listPesertaAdmin = cleanData;
if(listPesertaAdmin.length === 0) listPesertaAdmin.push(['', '', '', '', '', '']);
renderTabelPeserta();
}).withFailureHandler(function(err) {
showLoading(false); showToast((err && err.message) ? err.message.replace(/^Error:\s*/, '') : "Gagal menyimpan data", "error");
}).simpanDataPesertaKode(cleanData);
}

// ==== TANDA TANGAN GURU & SISWA (gambar disimpan di Google Drive; sheet hanya menyimpan ID file) ====
var ttdModalPad = null;
var ttdModalOpsi = null;
var listGuruAdmin = [];

function urlTtdDrive(id) { return id ? 'https://lh3.googleusercontent.com/d/' + id : ''; }

// Bila alamat utama gagal dimuat, dicoba dua alamat Drive lain sebelum gambar disembunyikan
function ttdGagal(img) {
var id = img.getAttribute('data-id') || '';
var t = parseInt(img.getAttribute('data-t') || '0', 10);
var alt = ['https://drive.google.com/thumbnail?id=' + id + '&sz=w600', 'https://drive.google.com/uc?export=view&id=' + id];
if (id && t < alt.length) { img.setAttribute('data-t', String(t + 1)); img.src = alt[t]; } else { img.style.display = 'none'; }
}

function htmlImgTtdDrive(id, kelas, gaya) {
return '<img class="' + kelas + '"' + (gaya ? ' style="' + gaya + '"' : '') + ' data-id="' + esc(id) + '" data-t="0" src="' + esc(urlTtdDrive(id)) + '" alt="" onerror="ttdGagal(this)">';
}

function bukaModalTtd(opsi) {
ttdModalOpsi = opsi;
dkEl('ttdModalJudul').innerText = opsi.judul || 'Tanda Tangan';
dkEl('ttdModalSub').innerText = opsi.sub || '';
if (!ttdModalPad) {
ttdModalPad = buatPapanTtd('ttdModalPad', null);
var w = dkEl('ttdModalPad');
var bTerakhir = w.querySelector('[data-a="terakhir"]'); if (bTerakhir) bTerakhir.style.display = 'none';
var bHapus = w.querySelector('[data-a="hapus"]'); if (bHapus) bHapus.innerHTML = '<i class="fa-solid fa-eraser"></i> Bersihkan kotak';
}
ttdModalPad.hapus();
var lama = dkEl('ttdModalLama'), wadahLama = dkEl('ttdModalLamaWadah');
if (opsi.id) { lama.style.display = ''; lama.setAttribute('data-id', opsi.id); lama.setAttribute('data-t', '0'); lama.src = urlTtdDrive(opsi.id); wadahLama.classList.remove('hidden'); }
else { wadahLama.classList.add('hidden'); lama.removeAttribute('src'); }
dkEl('ttdModalBtnHapus').classList.toggle('hidden', !opsi.id);
setModalTtdSibuk(false);
var m = dkEl('modalTtd'); m.classList.remove('hidden'); m.classList.add('flex');
}

function tutupModalTtd() {
var m = dkEl('modalTtd'); m.classList.add('hidden'); m.classList.remove('flex');
ttdModalOpsi = null;
}

function setModalTtdSibuk(sibuk) {
var ids = ['ttdModalBtnSimpan', 'ttdModalBtnHapus', 'ttdModalBtnBatal'];
for (var i = 0; i < ids.length; i++) { var b = dkEl(ids[i]); b.disabled = sibuk; b.classList.toggle('opacity-60', sibuk); }
}

function simpanModalTtd() {
var o = ttdModalOpsi; if (!o) return;
var data = ttdModalPad.ambil();
if (!data) { showToast("Gambar tanda tangan dulu pada kotak.", "error"); return; }
setModalTtdSibuk(true);
showToast("Menyimpan tanda tangan ke Drive...", "info");
o.simpan(data, function() { tutupModalTtd(); showToast("Tanda tangan tersimpan.", "success"); },
function(err) { setModalTtdSibuk(false); showToast(pesanGalat(err, "Gagal menyimpan tanda tangan. Periksa koneksi lalu coba lagi."), "error"); });
}

function hapusModalTtd() {
var o = ttdModalOpsi; if (!o || !o.id) return;
if (!window.confirm('Hapus tanda tangan yang tersimpan untuk ' + (o.sub || 'orang ini') + '?')) return;
setModalTtdSibuk(true);
o.hapus(function() { tutupModalTtd(); showToast("Tanda tangan dihapus.", "success"); },
function(err) { setModalTtdSibuk(false); showToast(pesanGalat(err, "Gagal menghapus tanda tangan. Periksa koneksi lalu coba lagi."), "error"); });
}

// ---- Siswa (kolom TTD pada tabel Data Peserta) ----
function htmlSelTtdPeserta(idx) {
var r = listPesertaAdmin[idx]; var ada = !!(r && r[5]);
return '<button type="button" onclick="ttdPesertaKlik(' + idx + ')" title="' + (ada ? 'Lihat / ubah / hapus tanda tangan' : 'Gambar tanda tangan') + '" class="px-2 py-1 rounded border text-xs transition ' +
(ada ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-50 border-slate-300 text-slate-500 hover:bg-slate-100') +
'"><i class="fa-solid ' + (ada ? 'fa-circle-check' : 'fa-pen-nib') + '"></i></button>';
}

function segarkanSelTtdPeserta(r) {
var i = listPesertaAdmin.indexOf(r);
var td = i >= 0 ? dkEl('ttdSelP' + i) : null;
if (td) td.innerHTML = htmlSelTtdPeserta(i);
}

function ttdPesertaKlik(idx) {
var r = listPesertaAdmin[idx]; if (!r) return;
var kode = String(r[3]).trim();
if (!kode) { showToast("Isi Kode Peserta dan klik Simpan dulu, baru tanda tangan bisa ditambahkan.", "error"); return; }
var nama = String(r[1]).trim() || 'Siswa', kelas = String(r[0]).trim();
bukaModalTtd({
judul: 'Tanda Tangan Siswa', sub: nama + (kelas ? ' \u2022 Kelas ' + kelas : ''), id: r[5] || '',
simpan: function(data, ok, gagal) {
google.script.run.withSuccessHandler(function(id) { r[5] = id; segarkanSelTtdPeserta(r); ok(); }).withFailureHandler(gagal).simpanTtdSiswa(kode, data);
},
hapus: function(ok, gagal) {
google.script.run.withSuccessHandler(function() { r[5] = ''; segarkanSelTtdPeserta(r); ok(); }).withFailureHandler(gagal).hapusTtdSiswa(kode);
}
});
}

// ---- Guru (menu Data Guru) ----
function loadAdminGuru(sesudah) {
showLoading(true);
google.script.run.withSuccessHandler(function(data) {
showLoading(false);
listGuruAdmin = [];
for (var i = 0; i < (data ? data.length : 0); i++) { listGuruAdmin.push([String(data[i][0] || ''), String(data[i][1] || ''), String(data[i][2] || '')]); }
renderTabelGuru();
if (sesudah) sesudah();
}).withFailureHandler(function(err) {
showLoading(false); showToast(pesanGalat(err, "Gagal memuat data guru"), "error");
}).getDataGuruAdmin();
}

function renderTabelGuru() {
var tbody = dkEl('guruTableBody'), info = dkEl('guruInfo');
if (!listGuruAdmin.length) {
tbody.innerHTML = '<tr><td colspan="5" class="px-3 py-8 text-center text-slate-400">Belum ada data guru. Klik "Tambah Guru" untuk menambahkan.</td></tr>';
info.innerText = 'Data guru kosong.';
return;
}
var h = '', punya = 0;
for (var i = 0; i < listGuruAdmin.length; i++) {
var g = listGuruAdmin[i], ada = !!g[2];
if (ada) punya++;
h += '<tr class="hover:bg-slate-50"><td class="px-3 py-2 text-center text-slate-500 font-bold border-r border-slate-100">' + (i + 1) + '</td>' +
'<td class="px-3 py-2 font-semibold text-slate-800 border-r border-slate-100">' + esc(g[0]) + '</td>' +
'<td class="px-3 py-2 text-slate-600 border-r border-slate-100">' + (esc(g[1]) || '-') + '</td>' +
'<td class="px-3 py-2 text-center border-r border-slate-100"><button type="button" onclick="ttdGuruKlik(' + i + ')" class="px-3 py-1.5 rounded-md border text-[11px] md:text-xs font-semibold inline-flex items-center gap-1.5 transition active:scale-95 ' +
(ada ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100') + '"><i class="fa-solid ' + (ada ? 'fa-circle-check' : 'fa-pen-nib') + '"></i> ' + (ada ? 'Lihat / Ubah' : 'Gambar TTD') + '</button></td>' +
'<td class="px-2 py-2 text-center whitespace-nowrap">' +
'<button type="button" onclick="bukaGuruForm(\'lihat\',' + i + ')" title="Lihat" class="px-2 py-1.5 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 text-xs mr-1"><i class="fa-solid fa-eye"></i></button>' +
'<button type="button" onclick="bukaGuruForm(\'edit\',' + i + ')" title="Ubah" class="px-2 py-1.5 rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs mr-1"><i class="fa-solid fa-pen-to-square"></i></button>' +
'<button type="button" onclick="hapusGuruKlik(' + i + ')" title="Hapus" class="px-2 py-1.5 rounded-md border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs"><i class="fa-solid fa-trash-can"></i></button></td></tr>';
}
tbody.innerHTML = h;
info.innerText = listGuruAdmin.length + ' guru, ' + punya + ' sudah memiliki tanda tangan.';
}

// ---- Tambah / Ubah / Lihat guru (satu jendela, tiga mode) ----
var guruFormMode = '', guruFormRef = null;

function bukaGuruForm(mode, i) {
var g = mode === 'tambah' ? null : listGuruAdmin[i];
if (mode !== 'tambah' && !g) return;
guruFormMode = mode; guruFormRef = g;
var lihat = mode === 'lihat';
dkEl('guruModalJudul').innerText = mode === 'tambah' ? 'Tambah Guru' : (lihat ? 'Data Guru' : 'Ubah Data Guru');
dkSet('guruInNama', g ? g[0] : ''); dkSet('guruInNip', g ? g[1] : '');
var ids = ['guruInNama', 'guruInNip'];
for (var k = 0; k < ids.length; k++) { var e = dkEl(ids[k]); e.readOnly = lihat; e.classList.toggle('bg-slate-100', lihat); }
var wadah = dkEl('guruModalTtdWadah'), img = dkEl('guruModalTtd'), kosong = dkEl('guruModalTtdKosong');
wadah.classList.toggle('hidden', mode === 'tambah');
if (g && g[2]) { img.style.display = ''; img.setAttribute('data-id', g[2]); img.setAttribute('data-t', '0'); img.src = urlTtdDrive(g[2]); kosong.classList.add('hidden'); }
else { img.removeAttribute('src'); img.style.display = 'none'; kosong.classList.remove('hidden'); }
dkEl('guruModalBtnTtd').classList.toggle('hidden', mode === 'tambah');
dkEl('guruModalBtnSimpan').classList.toggle('hidden', lihat);
dkEl('guruModalBtnSimpan').disabled = false; dkEl('guruModalBtnSimpan').classList.remove('opacity-60');
var m = dkEl('modalGuru'); m.classList.remove('hidden'); m.classList.add('flex');
if (!lihat) { try { dkEl('guruInNama').focus(); } catch (x) {} }
}

function tutupGuruForm() {
var m = dkEl('modalGuru'); m.classList.add('hidden'); m.classList.remove('flex');
guruFormRef = null;
}

function guruModalKeTtd() {
var i = listGuruAdmin.indexOf(guruFormRef);
if (i < 0) return;
tutupGuruForm();
ttdGuruKlik(i);
}

function cariIndexGuru(nama, nip) {
for (var i = 0; i < listGuruAdmin.length; i++) {
if (normNamaGuru(listGuruAdmin[i][0]) === normNamaGuru(nama) && String(listGuruAdmin[i][1]).trim() === nip) return i;
}
return -1;
}

function simpanGuruForm() {
var nama = dkVal('guruInNama').replace(/\s+/g, ' ').trim(), nip = dkVal('guruInNip').trim();
if (!nama) { showToast("Nama guru wajib diisi.", "error"); try { dkEl('guruInNama').focus(); } catch (x) {} return; }
var tambah = guruFormMode === 'tambah', ref = guruFormRef;
var btn = dkEl('guruModalBtnSimpan'); btn.disabled = true; btn.classList.add('opacity-60');
showToast("Menyimpan data guru...", "info");
function lepas() { btn.disabled = false; btn.classList.remove('opacity-60'); }
var jalan = google.script.run.withSuccessHandler(function() {
lepas(); tutupGuruForm();
loadAdminGuru(function() {
if (tambah) {
var idx = cariIndexGuru(nama, nip);
showToast("Guru ditambahkan. Silakan gambar tanda tangannya.", "success");
if (idx >= 0) ttdGuruKlik(idx);
} else {
showToast("Data guru diperbarui. Bila perlu, gambar tanda tangan baru lewat tombol Lihat / Ubah.", "success");
}
});
}).withFailureHandler(function(err) {
lepas(); showToast(pesanGalat(err, "Gagal menyimpan data guru. Periksa koneksi lalu coba lagi."), "error");
});
if (tambah) jalan.tambahGuru(nama, nip); else jalan.ubahGuru(ref[0], ref[1], nama, nip);
}

function hapusGuruKlik(i) {
var g = listGuruAdmin[i]; if (!g) return;
if (!window.confirm('Hapus guru "' + g[0] + '"?\n\nTanda tangannya ikut dihapus dari Drive. Dokumen lama yang memakai nama ini tidak akan menampilkan tanda tangan saat dicetak ulang.')) return;
showToast("Menghapus guru...", "info");
google.script.run.withSuccessHandler(function() {
showToast("Guru dihapus.", "success"); loadAdminGuru();
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal menghapus guru. Periksa koneksi lalu coba lagi."), "error");
}).hapusGuru(g[0], g[1]);
}

function ttdGuruKlik(i) {
var g = listGuruAdmin[i]; if (!g) return;
bukaModalTtd({
judul: 'Tanda Tangan Guru', sub: g[0], id: g[2] || '',
simpan: function(data, ok, gagal) {
google.script.run.withSuccessHandler(function(id) { g[2] = id; renderTabelGuru(); ok(); }).withFailureHandler(gagal).simpanTtdGuru(g[0], g[1], data);
},
hapus: function(ok, gagal) {
google.script.run.withSuccessHandler(function() { g[2] = ''; renderTabelGuru(); ok(); }).withFailureHandler(gagal).hapusTtdGuru(g[0], g[1]);
}
});
}

// ==== CETAK KARTU PESERTA ====
var dataKartu = [];
var TTD_KEPSEK_URL = 'ttd-kepsek.png';
var TTD_PROKTOR_URL = 'ttd-proktor.png';
var STEMPEL_KEPSEK_URL = 'stempel-kepsek.png';
var ttdKartu = TTD_KEPSEK_URL;
var KARTU_KEY = 'smpn8_kartu_setting';

function hariIniIndonesia() {
var bln = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
var d = new Date();
return d.getDate() + ' ' + bln[d.getMonth()] + ' ' + d.getFullYear();
}

function muatPengaturanKartu() {
var st = {};
try { st = JSON.parse(localStorage.getItem(KARTU_KEY) || '{}') || {}; } catch (e) { st = {}; }
document.getElementById('kartuTahun').value = st.tahun || '2026-2027';
document.getElementById('kartuTanggal').value = st.tanggal || ('Surabaya, ' + hariIniIndonesia());
document.getElementById('kartuKepsek').value = st.kepsek || '';
document.getElementById('kartuNip').value = st.nip || '';
ttdKartu = TTD_KEPSEK_URL;
tampilkanTtd();
}

function simpanPengaturanKartu() {
try {
localStorage.setItem(KARTU_KEY, JSON.stringify({
tahun: document.getElementById('kartuTahun').value,
tanggal: document.getElementById('kartuTanggal').value,
kepsek: document.getElementById('kartuKepsek').value,
nip: document.getElementById('kartuNip').value,
ttd: ttdKartu
}));
} catch (e) { showToast("Pengaturan tidak bisa disimpan di browser ini.", "error"); }
}

function tampilkanTtd() {
var img = document.getElementById('kartuTtdPreview');
var btn = document.getElementById('kartuTtdHapus');
btn.classList.add('hidden');
img.onload = function() { this.classList.remove('hidden'); };
img.onerror = function() { this.classList.add('hidden'); };
img.src = TTD_KEPSEK_URL;
}

function unggahTandaTangan(input) {
var f = input.files && input.files[0];
if (!f) return;
var reader = new FileReader();
reader.onload = function(e) {
var img = new Image();
img.onload = function() {
var skala = Math.min(1, 500 / img.width);
var c = document.createElement('canvas');
c.width = Math.round(img.width * skala); c.height = Math.round(img.height * skala);
c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
ttdKartu = c.toDataURL('image/png');
tampilkanTtd(); simpanPengaturanKartu(); buatPratinjauKartu();
};
img.src = e.target.result;
};
reader.readAsDataURL(f);
}

function hapusTandaTangan() {
ttdKartu = ''; document.getElementById('kartuTtdFile').value = '';
tampilkanTtd(); simpanPengaturanKartu(); buatPratinjauKartu();
}

function siapkanHalamanKartu() {
muatPengaturanKartu();
terapkanAdministrasiKeKartu();
muatDaftarMapel(function(berubah) { if (berubah && currentTab === 'admin-kartu') buatPratinjauKartu(); });
muatJadwal(function(berubah) { if (berubah && currentTab === 'admin-kartu') buatPratinjauKartu(); });
showLoading(true);
google.script.run.withSuccessHandler(function(data) {
showLoading(false);
dataKartu = normalisasiBarisPeserta(data);
var sel = document.getElementById('kartuKelas');
var pilihan = sel.value;
var daftarKelas = [], ada = {};
for (var i = 0; i < dataKartu.length; i++) {
var k = dataKartu[i][0].trim();
if (k && !ada[k]) { ada[k] = true; daftarKelas.push(k); }
}
daftarKelas.sort(function(a, b) { return a.localeCompare(b, 'id', { numeric: true }); });
sel.innerHTML = '<option value="">Semua Kelas</option>';
for (var j = 0; j < daftarKelas.length; j++) { sel.innerHTML += '<option value="' + esc(daftarKelas[j]) + '">' + esc(daftarKelas[j]) + '</option>'; }
sel.value = pilihan;
buatPratinjauKartu();
}).withFailureHandler(function() {
showLoading(false); showToast("Gagal memuat data peserta", "error");
}).getSemuaDataPeserta();
}

function htmlSatuKartu(r, cfg) {
var ttd = cfg.ttd ? '<img class="ttd-gbr" src="' + cfg.ttd + '" alt="" onerror="this.style.display=\'none\'">' + htmlStempelKepsek() : '';
return '<div class="kartu">' +
'<div class="k-head"><img class="k-logo" src="logo.png" alt="" onerror="this.style.display=\'none\'">' +
'<div class="k-judul"><div class="k-t1">KARTU PESERTA ASESMEN</div><div class="k-t2">SMP NEGERI 8 SURABAYA</div><div class="k-t3">Tahun Ajaran ' + esc(cfg.tahun) + '</div></div></div>' +
'<div class="k-garis"></div>' +
'<div class="k-baris"><span class="k-lbl">Nama</span><span class="k-sep">:</span><span class="k-val">' + esc(r[1]) + '</span></div>' +
'<div class="k-baris"><span class="k-lbl">Kelas</span><span class="k-sep">:</span><span class="k-val">' + esc(r[0]) + '</span></div>' +
'<div class="k-baris"><span class="k-lbl">Ruang</span><span class="k-sep">:</span><span class="k-val">' + (String(r[4] || '').trim() !== '' ? esc(r[4]) : '-') + '</span></div>' +
'<div class="k-baris"><span class="k-lbl">Kode Peserta</span><span class="k-sep">:</span><span class="k-val"><span class="k-box">' + esc(r[3]) + '</span></span></div>' +
'<div class="k-baris"><span class="k-lbl">Password</span><span class="k-sep">:</span><span class="k-val"><span class="k-box">' + esc(r[2]) + '</span></span></div>' +
'<div class="k-ttd"><div>' + esc(cfg.tanggal) + '</div><div>Kepala Sekolah,</div><div class="k-ttd-img">' + ttd + '</div><div class="k-kepsek">' + esc(cfg.kepsek) + '</div><div>NIP. ' + esc(cfg.nip) + '</div></div>' +
'</div>';
}

function jenisJadwalUntukKelas(kelas) {
var pilih = document.getElementById('kartuJadwalJenis').value;
if (pilih) return pilih;
var m = /^\s*(7|8|9)/.exec(String(kelas || ''));
return m ? 'SAS KELAS ' + m[1] : '';
}

function barisJadwalJenis(jenis) {
var hasil = [];
var urut = getMapelJenis(jenis);
var peta = dataJadwal[jenis] || {};
for (var mapel in peta) {
if (!Object.prototype.hasOwnProperty.call(peta, mapel)) continue;
var tgl = peta[mapel] && peta[mapel].tgl;
if (!tgl || !parseTanggalJadwal(tgl)) continue;
var o = urut.indexOf(mapel);
if (o === -1) continue;
hasil.push({ mapel: mapel, tgl: tgl, jam: peta[mapel].jam || '', o: o });
}
hasil.sort(function(a, b) {
if (a.tgl !== b.tgl) return a.tgl < b.tgl ? -1 : 1;
if (a.jam !== b.jam) return a.jam < b.jam ? -1 : 1;
return a.o - b.o;
});
return hasil;
}

function htmlJadwalKartu(jenis, cfg) {
var baris = jenis ? barisJadwalJenis(jenis) : [];
var isi;
if (!baris.length) {
isi = '<div class="k-jd-kosong">Jadwal belum diatur.</div>';
} else {
isi = '<div class="k-jd-wrap"><table class="k-jd-tabel">' +
'<thead><tr><th>No.</th><th>Mata Pelajaran</th><th>Hari/Tanggal</th><th>Waktu</th></tr></thead><tbody>';
for (var i = 0; i < baris.length; i++) {
var w = teksWaktuJadwal(baris[i].jam);
isi += '<tr><td class="k-jd-c">' + (i + 1) + '</td><td>' + esc(baris[i].mapel) + '</td><td>' + esc(teksTanggalJadwal(baris[i].tgl)) + '</td><td class="k-jd-c">' + (w ? w + ' WIB' : '-') + '</td></tr>';
}
isi += '</tbody></table></div>';
}
return '<div class="kartu">' +
'<div class="k-head k-jd-head"><img class="k-logo" src="logo.png" alt="" onerror="this.style.display=\'none\'">' +
'<div class="k-judul"><div class="k-t1">JADWAL ASESMEN</div><div class="k-t2">SMP NEGERI 8 SURABAYA</div><div class="k-t3">TAHUN AJARAN ' + esc(cfg.tahun) + '</div></div></div>' +
'<div class="k-garis k-garis-jd"></div>' + (baris.length ? isi.replace('<table class="k-jd-tabel"', '<table data-jenis="' + esc(jenis) + '" class="k-jd-tabel"') : isi) + '</div>';
}

// Menyesuaikan ukuran font tabel jadwal agar seluruh baris dan kolom muat dalam satu kartu (satu baris per sel)
function sesuaikanTabelJadwal() {
var root = document.getElementById('kartuPreview');
if (!root) return;
var tabel = root.querySelectorAll('table.k-jd-tabel');
var selesai = {};
for (var i = 0; i < tabel.length; i++) {
var jenis = tabel[i].getAttribute('data-jenis');
if (selesai[jenis] === undefined) {
var t = tabel[i], wrap = t.parentNode, kartu = wrap.parentNode;
if (!kartu.clientWidth) return;
var padBawah = parseFloat(window.getComputedStyle(kartu).paddingBottom) || 0;
var ukuran = 8;
t.style.width = 'auto';
for (; ukuran > 3.5; ukuran -= 0.25) {
t.style.fontSize = ukuran + 'pt';
var lebarOk = t.getBoundingClientRect().width <= wrap.getBoundingClientRect().width - 1;
var tinggiOk = (wrap.offsetTop + t.getBoundingClientRect().height) <= (kartu.clientHeight - padBawah - 1);
if (lebarOk && tinggiOk) break;
}
t.style.width = '';
selesai[jenis] = ukuran;
}
tabel[i].style.fontSize = selesai[jenis] + 'pt';
}
}

function buatPratinjauKartu() {
var cfg = {
tahun: document.getElementById('kartuTahun').value,
tanggal: document.getElementById('kartuTanggal').value,
kepsek: document.getElementById('kartuKepsek').value,
nip: document.getElementById('kartuNip').value,
ttd: ttdKartu
};
var kelasPilih = document.getElementById('kartuKelas').value;
var daftar = [], tanpaKode = 0;
for (var i = 0; i < dataKartu.length; i++) {
var r = dataKartu[i];
if (r[1].trim() === '') continue;
if (kelasPilih && r[0].trim() !== kelasPilih) continue;
if (r[3].trim() === '') { tanpaKode++; continue; }
daftar.push(r);
}
daftar.sort(function(a, b) {
var c = a[0].localeCompare(b[0], 'id', { numeric: true });
return c !== 0 ? c : a[1].localeCompare(b[1], 'id');
});
var cacheJadwal = {};
var html = '';
// Tiap baris: kartu peserta (kiri) + jadwal asesmen kelasnya (kanan); 4 baris per lembar = 8 kotak
for (var j = 0; j < daftar.length; j += 4) {
html += '<div class="sheet-kartu">';
for (var k = j; k < j + 4 && k < daftar.length; k++) {
var jenis = jenisJadwalUntukKelas(daftar[k][0]);
if (cacheJadwal[jenis] === undefined) cacheJadwal[jenis] = htmlJadwalKartu(jenis, cfg);
html += htmlSatuKartu(daftar[k], cfg) + cacheJadwal[jenis];
}
html += '</div>';
}
document.getElementById('kartuPreview').innerHTML = html;
sesuaikanTabelJadwal();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(sesuaikanTabelJadwal);
var info = daftar.length + ' kartu peserta (' + Math.ceil(daftar.length / 4) + ' lembar, tiap lembar 4 kartu + 4 jadwal).';
if (tanpaKode > 0) info += ' ' + tanpaKode + ' siswa belum punya Kode Peserta dan tidak dicetak. Isi dulu di menu Data Peserta.';
document.getElementById('kartuInfo').innerText = info;
return daftar.length;
}

function cetakKartu() {
var jml = buatPratinjauKartu();
if (!jml) { showToast("Tidak ada kartu untuk dicetak.", "error"); return; }
var root = document.getElementById('printRoot');
if (!root) { root = document.createElement('div'); root.id = 'printRoot'; document.body.appendChild(root); }
root.innerHTML = document.getElementById('kartuPreview').innerHTML;
document.body.classList.add('printing');
var bersih = function() { document.body.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', bersih); };
window.addEventListener('afterprint', bersih);
setTimeout(function() { window.print(); }, 300);
}

// Kolom di halaman lain yang memakai data Administrasi dibekukan (tidak dihapus)
function bekukanKolomKartu() {
var ids = ['kartuTahun', 'kartuKepsek', 'kartuNip', 'kartuTtdFile'];
for (var i = 0; i < ids.length; i++) {
var el = document.getElementById(ids[i]);
if (!el) continue;
el.disabled = true;
el.classList.add('bg-slate-100', 'cursor-not-allowed');
el.title = 'Diatur di Setting Ujian > Administrasi';
}
var btn = document.getElementById('kartuTtdHapus');
if (btn) btn.classList.add('hidden');
}

function isiKolomKartuDariAdministrasi(d) {
document.getElementById('kartuTahun').value = d.tahun || '';
document.getElementById('kartuKepsek').value = d.kepsek || '';
document.getElementById('kartuNip').value = d.nip || '';
ttdKartu = TTD_KEPSEK_URL;
tampilkanTtd();
bekukanKolomKartu();
}

function terapkanAdministrasiKeKartu() {
isiKolomKartuDariAdministrasi(dataAdministrasi);
google.script.run.withSuccessHandler(function(d) {
dataAdministrasi = gabungAdministrasi(d);
isiKolomKartuDariAdministrasi(dataAdministrasi);
buatPratinjauKartu();
}).withFailureHandler(function() {
showToast("Gagal memuat data Administrasi", "error");
}).getAdministrasi();
}

// ==========================================
// BERITA ACARA & DAFTAR HADIR
// ==========================================
var admDok = { tahun: '', namaAsesmen: '', kepsek: '', nip: '', proktor: '', nipProktor: '' };
var daftarGuru = [];
var guruMuat = false;
var PENGAWAS_LAINNYA = '__lainnya__';
var pesertaRuang = [];
var pesertaRuangMuat = false;
var daftarBA = [];
var daftarDH = [];
var BARIS_PER_HALAMAN = 5;
var halamanBA = 1, halamanDH = 1, cariBATerakhir = '', cariDHTerakhir = '';
var baState = { id: '', ttd: '', fileUrl: '', kegiatan: '', tidakHadir: [], manualHadir: false, manualTidak: false, kotor: false, menyimpan: false };
var dhState = { id: '', ttd: '', fileUrl: '', asesmen: '', tahun: '', kotor: false, menyimpan: false, hadir: {} };
var baPad = null;
var baFormSiap = false;
var dhPad = null;
var dhFormSiap = false;
var targetUnggah = null;
var TTD_TERAKHIR_KEY = 'smpn8_ttd_terakhir';
var PREF_DOK_KEY = 'smpn8_pref_dokumen';
try { localStorage.removeItem(PREF_DOK_KEY); } catch (e) {}   // memori pengawas terakhir sudah tidak dipakai; nilai lama dibuang
var LEBAR_A4_PX = 793.7;
var BATAS_BERKAS_MB = 5;

function dkEl(id) { return document.getElementById(id); }
function dkVal(id) { var e = dkEl(id); return e ? String(e.value === null || e.value === undefined ? '' : e.value).trim() : ''; }
function dkSet(id, v) { var e = dkEl(id); if (e) e.value = (v === null || v === undefined) ? '' : v; }
function dkTitik(v, titik) { v = String(v === null || v === undefined ? '' : v).trim(); return v ? esc(v) : '<span class="dok-titik">' + (titik || '..........') + '</span>'; }
function dkIsoHariIni() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function dkAngka(v) { var n = parseInt(String(v), 10); return isNaN(n) ? null : n; }
function dkParseJson(s, cadangan) { try { var x = JSON.parse(s); return x === null ? cadangan : x; } catch (e) { return cadangan; } }
function dkLsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function dkLsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

function pesanGalat(err, cadangan) {
var m = (err && err.message) ? String(err.message).replace(/^(Error:\s*)+/, '') : '';
if (!m || /failed to fetch|networkerror|load failed|unexpected token|json/i.test(m)) return cadangan || 'Koneksi ke server bermasalah. Coba lagi.';
return m;
}

function dkTanggalPanjang(tgl) {
var dt = parseTanggalJadwal(tgl);
return dt ? (dt.getDate() + ' ' + BULAN_ID[dt.getMonth()] + ' ' + dt.getFullYear()) : '';
}

// ---------- Data pendukung (Administrasi & peserta per ruang) ----------
function muatAdmDok(sesudah) {
google.script.run.withSuccessHandler(function(d) {
d = d || {};
admDok = { tahun: d.tahun || '', namaAsesmen: d.namaAsesmen || '', kepsek: d.kepsek || '', nip: d.nip || '', proktor: d.proktor || '', nipProktor: d.nipProktor || '' };
if (sesudah) sesudah();
}).withFailureHandler(function() {
showToast("Gagal memuat data Administrasi", "error");
if (sesudah) sesudah();
}).getAdministrasiGuru();
}

function muatPesertaRuang(sesudah) {
google.script.run.withSuccessHandler(function(data) {
pesertaRuang = [];
for (var i = 0; i < (data ? data.length : 0); i++) { pesertaRuang.push([String(data[i][0] || ''), String(data[i][1] || ''), String(data[i][2] || ''), String(data[i][3] || '')]); }
pesertaRuangMuat = true;
if (sesudah) sesudah();
}).withFailureHandler(function() {
showToast("Gagal memuat data peserta per ruang", "error");
}).getPesertaRuang();
}

function dkRuang(v) { var r = String(v === null || v === undefined ? '' : v).trim(); return /^[0-9]+$/.test(r) ? String(parseInt(r, 10)) : r; }

function pesertaDiRuang(ruang) {
var r = dkRuang(ruang);
var hasil = [];
if (!r) return hasil;
for (var i = 0; i < pesertaRuang.length; i++) { if (pesertaRuang[i][2] === r) hasil.push([pesertaRuang[i][0], pesertaRuang[i][1], pesertaRuang[i][3]]); }
hasil.sort(function(a, b) { var c = a[0].localeCompare(b[0], 'id', { numeric: true }); return c !== 0 ? c : a[1].localeCompare(b[1], 'id'); });
return hasil;
}

function daftarRuangAda() {
var ada = {}, hasil = [];
for (var i = 0; i < pesertaRuang.length; i++) { var r = pesertaRuang[i][2]; if (!ada[r]) { ada[r] = true; hasil.push(r); } }
hasil.sort(function(a, b) { return parseInt(a, 10) - parseInt(b, 10); });
return hasil;
}

function daftarMapelGabungan() {
var hasil = [], ada = {};
for (var i = 0; i < ASSESSMENT_TYPES.length; i++) {
var l = getMapelJenis(ASSESSMENT_TYPES[i]) || [];
for (var j = 0; j < l.length; j++) { var k = String(l[j]).toLowerCase(); if (!ada[k]) { ada[k] = true; hasil.push(l[j]); } }
}
return hasil;
}

function isiDropdownMapel(id) {
var sel = dkEl(id); if (!sel) return;
var pilih = sel.value;
var daftar = daftarMapelGabungan();
if (pilih && daftar.indexOf(pilih) === -1) daftar.push(pilih);
var h = '<option value="">Pilih mata pelajaran</option>';
for (var i = 0; i < daftar.length; i++) h += '<option value="' + esc(daftar[i]) + '">' + esc(daftar[i]) + '</option>';
sel.innerHTML = h;
sel.value = pilih;
}

// ---------- Dropdown pengawas (dari sheet DataGuru) + opsi "Lainnya" ----------
// p = 'ba' atau 'dh'. Nilai sebenarnya tetap disimpan di kotak <p>Pengawas dan <p>Nip.
function muatDaftarGuru(sesudah) {
google.script.run.withSuccessHandler(function(data) {
daftarGuru = [];
for (var i = 0; i < (data ? data.length : 0); i++) { daftarGuru.push([String(data[i][0] || ''), String(data[i][1] || ''), String(data[i][2] || '')]); }
guruMuat = true;
if (sesudah) sesudah();
}).withFailureHandler(function() {
daftarGuru = []; guruMuat = true;
if (sesudah) sesudah();
}).getDaftarGuru();
}

function normNamaGuru(v) { return String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim().toUpperCase(); }

function isiDropdownPengawas(p) {
var sel = dkEl(p + 'PengawasPilih'); if (!sel) return;
var h = guruMuat ? '<option value="">Pilih pengawas</option>' : '<option value="">Memuat daftar guru...</option>';
for (var i = 0; i < daftarGuru.length; i++) h += '<option value="' + i + '">' + esc(daftarGuru[i][0]) + '</option>';
h += '<option value="' + PENGAWAS_LAINNYA + '">Lainnya (isi manual)</option>';
sel.innerHTML = h;
var info = dkEl(p + 'PengawasInfo');
if (info) { var kosong = guruMuat && daftarGuru.length === 0; info.textContent = kosong ? 'Daftar guru belum tersedia (sheet DataGuru kosong atau belum dibuat). Isi nama dan NIP secara manual.' : ''; info.classList.toggle('hidden', !kosong); }
}

function tampilkanModePengawas(p, manual) {
var wrap = dkEl(p + 'PengawasManual'), nip = dkEl(p + 'Nip');
if (wrap) wrap.classList.toggle('hidden', !manual);
if (nip) {
nip.readOnly = !manual;
nip.classList.toggle('bg-slate-100', !manual);
nip.classList.toggle('cursor-not-allowed', !manual);
nip.placeholder = manual ? 'Isi NIP (jika ada)' : 'Terisi otomatis';
}
}

// Menyetel pilihan dari nama/NIP yang ada (form baru, buka data tersimpan, atau daftar guru baru selesai dimuat)
function setPengawas(p, nama, nip) {
var sel = dkEl(p + 'PengawasPilih'); if (!sel) return;
isiDropdownPengawas(p);
nama = String(nama === null || nama === undefined ? '' : nama).trim();
nip = String(nip === null || nip === undefined ? '' : nip).trim();
if (!nama) {
dkSet(p + 'Pengawas', ''); dkSet(p + 'Nip', '');
if (guruMuat && daftarGuru.length === 0) { sel.value = PENGAWAS_LAINNYA; tampilkanModePengawas(p, true); }
else { sel.value = ''; tampilkanModePengawas(p, false); }
return;
}
var idx = -1, kunci = normNamaGuru(nama);
for (var i = 0; i < daftarGuru.length; i++) {
if (normNamaGuru(daftarGuru[i][0]) !== kunci) continue;
if (idx === -1 || (nip && daftarGuru[i][1] === nip)) idx = i;
}
if (idx !== -1) {
sel.value = String(idx);
dkSet(p + 'Pengawas', daftarGuru[idx][0]); dkSet(p + 'Nip', nip || daftarGuru[idx][1]);
tampilkanModePengawas(p, false);
} else {
sel.value = PENGAWAS_LAINNYA;
dkSet(p + 'Pengawas', nama); dkSet(p + 'Nip', nip);
tampilkanModePengawas(p, true);
}
}

function pilihPengawas(p) {
var sel = dkEl(p + 'PengawasPilih'); if (!sel) return;
var v = sel.value;
if (v === PENGAWAS_LAINNYA) {
dkSet(p + 'Pengawas', ''); dkSet(p + 'Nip', '');
tampilkanModePengawas(p, true);
try { dkEl(p + 'Pengawas').focus(); } catch (e) {}
} else if (v === '') {
dkSet(p + 'Pengawas', ''); dkSet(p + 'Nip', '');
tampilkanModePengawas(p, false);
} else {
var g = daftarGuru[parseInt(v, 10)];
dkSet(p + 'Pengawas', g ? g[0] : ''); dkSet(p + 'Nip', g ? g[1] : '');
tampilkanModePengawas(p, false);
}
if (p === 'ba') perubahanBA(); else perubahanDH();
}

// Dipanggil saat daftar guru selesai dimuat: pertahankan isian yang sudah ada
function segarkanPengawas(p) { setPengawas(p, dkVal(p + 'Pengawas'), dkVal(p + 'Nip')); }

function idKotakPengawas(p) { var sel = dkEl(p + 'PengawasPilih'); return (sel && sel.value === PENGAWAS_LAINNYA) ? (p + 'Pengawas') : (p + 'PengawasPilih'); }

// ---------- Papan tanda tangan (gratis, tanpa library; jari / mouse / pena) ----------
function buatPapanTtd(wadahId, saatUbah) {
var wadah = dkEl(wadahId);
var W = 600, H = 220, WARNA = '#111827';
wadah.innerHTML = '<div class="dk-pad"><canvas width="' + W + '" height="' + H + '"></canvas><div class="dk-pad-label">Tanda tangan di sini</div></div>' +
'<div class="flex flex-wrap gap-2 mt-2">' +
'<button type="button" data-a="hapus" class="bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 hover:bg-red-50 transition"><i class="fa-solid fa-eraser"></i> Hapus</button>' +
'<label class="bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 hover:bg-slate-50 transition cursor-pointer"><i class="fa-solid fa-image"></i> Unggah gambar TTD<input type="file" accept="image/*" class="hidden"></label>' +
'<button type="button" data-a="terakhir" class="hidden bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 hover:bg-blue-50 transition"><i class="fa-solid fa-clock-rotate-left"></i> Pakai TTD terakhir</button>' +
'</div>' +
'<p class="text-[11px] text-slate-500 mt-1">Gambar pada kotak di atas, atau unggah foto tanda tangan di kertas putih.</p>';
var canvas = wadah.querySelector('canvas');
var label = wadah.querySelector('.dk-pad-label');
var ctx = canvas.getContext('2d');
ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = WARNA; ctx.fillStyle = WARNA;
var menggambar = false, adaIsi = false, lx = 0, ly = 0, mx = 0, my = 0, data = '';
var btnTerakhir = wadah.querySelector('[data-a="terakhir"]');

function pos(e) { var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }

function ekspor() {
var px = ctx.getImageData(0, 0, W, H).data;
var x0 = W, y0 = H, x1 = -1, y1 = -1;
for (var y = 0; y < H; y++) { for (var x = 0; x < W; x++) { if (px[(y * W + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } }
if (x1 < 0) return '';
var pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
var cw = x1 - x0 + 1, ch = y1 - y0 + 1;
var skala = Math.min(1, 420 / cw, 170 / ch);
var hasil = '';
for (var n = 0; n < 6; n++) {
var t = document.createElement('canvas');
t.width = Math.max(1, Math.round(cw * skala)); t.height = Math.max(1, Math.round(ch * skala));
t.getContext('2d').drawImage(canvas, x0, y0, cw, ch, 0, 0, t.width, t.height);
hasil = t.toDataURL('image/png');
if (hasil.length <= 40000) break;
skala *= 0.8;
}
return hasil;
}

function selesai() { data = adaIsi ? ekspor() : ''; if (!data) adaIsi = false; label.style.display = adaIsi ? 'none' : 'flex'; if (saatUbah) saatUbah(data); }
function bersihkan() { ctx.clearRect(0, 0, W, H); adaIsi = false; data = ''; label.style.display = 'flex'; }

canvas.addEventListener('pointerdown', function(e) {
if (e.pointerType === 'mouse' && e.button !== 0) return;
e.preventDefault();
if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (x) {} }
menggambar = true; var p = pos(e); lx = p.x; ly = p.y; mx = p.x; my = p.y;
ctx.beginPath(); ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
adaIsi = true; label.style.display = 'none';
});
canvas.addEventListener('pointermove', function(e) {
if (!menggambar) return; e.preventDefault();
var p = pos(e), tx = (lx + p.x) / 2, ty = (ly + p.y) / 2;
ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(lx, ly, tx, ty); ctx.stroke();
mx = tx; my = ty; lx = p.x; ly = p.y;
});
function akhiri() { if (!menggambar) return; menggambar = false; selesai(); }
canvas.addEventListener('pointerup', akhiri);
canvas.addEventListener('pointercancel', akhiri);
canvas.addEventListener('pointerleave', akhiri);

function gambarKe(src, hapusPutih, sesudah) {
var img = new Image();
img.onload = function() {
bersihkan();
var s = Math.min((W - 20) / img.width, (H - 20) / img.height, 1);
var w = Math.round(img.width * s), h = Math.round(img.height * s);
if (hapusPutih) {
var t = document.createElement('canvas'); t.width = w; t.height = h;
var tc = t.getContext('2d'); tc.drawImage(img, 0, 0, w, h);
var id = tc.getImageData(0, 0, w, h), d = id.data;
for (var i = 0; i < d.length; i += 4) {
var terang = Math.min(d[i], d[i + 1], d[i + 2]);
if (terang > 215) d[i + 3] = 0; else if (terang > 150) d[i + 3] = Math.round(d[i + 3] * (215 - terang) / 65);
}
tc.putImageData(id, 0, 0);
ctx.drawImage(t, Math.round((W - w) / 2), Math.round((H - h) / 2));
} else {
ctx.drawImage(img, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h);
}
adaIsi = true; label.style.display = 'none';
if (sesudah) sesudah();
};
img.onerror = function() { showToast("Gambar tanda tangan tidak bisa dibaca.", "error"); };
img.src = src;
}

function segarkanTombol() { btnTerakhir.classList.toggle('hidden', !dkLsGet(TTD_TERAKHIR_KEY)); }
wadah.querySelector('[data-a="hapus"]').addEventListener('click', function() { bersihkan(); if (saatUbah) saatUbah(''); });
btnTerakhir.addEventListener('click', function() {
var t = dkLsGet(TTD_TERAKHIR_KEY); if (!t) return;
gambarKe(t, false, function() { data = t; if (saatUbah) saatUbah(t); });
});
wadah.querySelector('input[type=file]').addEventListener('change', function() {
var f = this.files && this.files[0]; var input = this; if (!f) return;
var rd = new FileReader();
rd.onload = function(e) { gambarKe(e.target.result, true, function() { selesai(); }); input.value = ''; };
rd.readAsDataURL(f);
});
segarkanTombol();

return {
ambil: function() { return data; },
hapus: function() { bersihkan(); },
setel: function(url) { if (url) { gambarKe(url, false, function() { data = url; }); } else { bersihkan(); } },
segarkanTombol: segarkanTombol
};
}

// ---------- Pratinjau & cetak ----------
function skalakanPratinjau(idWadah, idSkala) {
var w = dkEl(idWadah), s = dkEl(idSkala);
if (!w || !s) return;
var lebar = w.clientWidth - 16;
if (lebar <= 0) return;
var k = Math.min(1, lebar / LEBAR_A4_PX);
if (k < 1) { s.style.transform = 'scale(' + k + ')'; s.style.margin = '0'; w.style.height = (s.offsetHeight * k + 16) + 'px'; }
else { s.style.transform = ''; s.style.margin = '0 auto'; w.style.height = ''; }
}

window.addEventListener('resize', function() { skalakanPratinjau('baPratinjauWadah', 'baPratinjau'); skalakanPratinjau('dhPratinjauWadah', 'dhPratinjau'); });

function tungguGambar(root, batas, sesudah) {
var imgs = root.querySelectorAll('img'), sisa = 0, selesai = false;
function lanjut() { if (selesai) return; selesai = true; sesudah(); }
for (var i = 0; i < imgs.length; i++) {
if (!imgs[i].complete) { sisa++; imgs[i].addEventListener('load', function() { sisa--; if (sisa <= 0) lanjut(); }); imgs[i].addEventListener('error', function() { sisa--; if (sisa <= 0) lanjut(); }); }
}
if (sisa === 0) lanjut(); else setTimeout(lanjut, batas);
}

function cetakDokumenHtml(html, batasGambar) {
var root = dkEl('printRoot');
if (!root) { root = document.createElement('div'); root.id = 'printRoot'; document.body.appendChild(root); }
root.innerHTML = html;
document.body.classList.add('printing');
sesuaikanKakiDH(root);
var bersih = function() { document.body.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', bersih); };
window.addEventListener('afterprint', bersih);
tungguGambar(root, batasGambar || 2500, function() { setTimeout(function() { window.print(); }, 150); });
}

function htmlKopDokumen(judul, tahun) {
if (tahun === undefined) tahun = admDok.tahun;
return '<div class="dok-kop"><img class="dok-logo" src="logo.png" alt="" onerror="this.style.display=\'none\'">' +
'<div class="dok-judul"><div class="dok-t1">' + judul + '</div><div class="dok-t2">SMP NEGERI 8 SURABAYA</div><div class="dok-t3">TAHUN AJARAN ' + dkTitik(tahun, '....') + '</div></div></div>';
}

// Stempel Kepala Sekolah: gambar terpisah (stempel-kepsek.png) yang ditumpuk di atas tanda tangan
function htmlStempelKepsek() { return '<img class="ttd-stempel" src="' + STEMPEL_KEPSEK_URL + '" alt="" onerror="this.style.display=\'none\'">'; }

// Semua gambar tanda tangan memakai kotak berukuran tetap (lihat CSS .ttd-gbr), apa pun ukuran gambar aslinya
function htmlGambarTtd(src, denganStempel, idDrive) { if (idDrive) return htmlImgTtdDrive(idDrive, 'ttd-gbr', ''); return src ? '<img class="ttd-gbr" src="' + esc(src) + '" alt="" onerror="this.style.display=\'none\'">' + (denganStempel ? htmlStempelKepsek() : '') : ''; }

function htmlBarisTtdBA(no, peran, nama, nip, adaNip, src, denganStempel, idDrive) {
return '<div class="dok-tb"><div class="dok-tb-no">' + no + '.</div><div class="dok-tb-peran">' + peran + '</div>' +
'<div class="dok-tb-nama"><div class="dok-garis">' + dkTitik(nama, '') + '</div>' +
(adaNip ? '<div class="dok-tb-nip"><span>NIP</span><div class="dok-garis">' + esc(nip || '') + '</div></div>' : '') + '</div>' +
'<div class="dok-tb-ttd"><span class="dok-tb-n">' + no + '.</span><div class="dok-tb-area">' + htmlGambarTtd(src, denganStempel, idDrive) + '</div></div></div>';
}

function htmlNamaTidakHadir(arr) {
if (!arr || !arr.length) return '-';
var h = '<div class="dok-nama-list' + (arr.length > 6 ? ' dua' : '') + '">';
for (var i = 0; i < arr.length; i++) h += '<div>' + (i + 1) + '. ' + esc(arr[i].n) + (arr[i].k ? ' (' + esc(arr[i].k) + ')' : '') + '</div>';
return h + '</div>';
}

function htmlBeritaAcara(d) {
var dt = parseTanggalJadwal(d.tanggal);
var hari = dt ? HARI_ID[dt.getDay()] : '', tgl = dt ? String(dt.getDate()) : '', bln = dt ? BULAN_ID[dt.getMonth()] : '', thn = dt ? String(dt.getFullYear()) : '';
var par = 'Pada hari ini ' + dkTitik(hari, '......') + ' tanggal ' + dkTitik(tgl, '....') + ' bulan ' + dkTitik(bln, '........') + ' tahun ' + dkTitik(thn, '......') +
', di SMP NEGERI 8 SURABAYA telah diselenggarakan ' + dkTitik(d.kegiatan, '..................') +
', dari pukul ' + dkTitik(d.jamMulai, '.....') + ' sampai dengan pukul ' + dkTitik(d.jamSelesai, '.....') + ' WIB dengan rincian sebagai berikut.';
function baris(no, lbl, isi) { return '<div class="dok-fr"><div class="dok-fn">' + no + '</div><div class="dok-fl">' + lbl + '</div><div class="dok-fs">:</div><div class="dok-fv">' + isi + '</div></div>'; }
return '<div class="sheet-dok">' + htmlKopDokumen('BERITA ACARA ASESMEN') +
'<p class="dok-par">' + par + '</p>' +
baris('1.', 'Ruang', dkTitik(d.ruang, '....')) +
baris('', 'Mata Pelajaran', dkTitik(d.mapel, '..................')) +
baris('', 'Jumlah Peserta Seharusnya', dkTitik(d.seharusnya, '....')) +
baris('', 'Jumlah Peserta Hadir', dkTitik(d.hadir, '....')) +
baris('', 'Jumlah Peserta Tidak Hadir', dkTitik(d.tidakHadir, '....')) +
baris('', 'Nama Peserta Tidak Hadir', htmlNamaTidakHadir(d.namaTidakHadir)) +
'<div class="dok-fr" style="margin-top:3mm;margin-bottom:0;"><div class="dok-fn">2.</div><div>Catatan Selama Asesmen :</div></div>' +
'<div class="dok-catatan">' + esc(d.catatan || '') + '</div>' +
'<div class="dok-ttd-judul">Yang membuat berita acara :</div>' +
'<div class="dok-ttd-kepala"><div class="kosong"></div><div class="ttd">TTD</div></div>' +
htmlBarisTtdBA(1, 'Proktor', admDok.proktor, admDok.nipProktor, true, 'ttd-proktor.png') +
htmlBarisTtdBA(2, 'Pengawas', d.pengawas, d.nip, !!(d.nip), d.ttd, false, idTtdGuruDH(d)) +
htmlBarisTtdBA(3, 'Penanggung Jawab', admDok.kepsek, admDok.nip, true, 'ttd-kepsek.png', true) +
'</div>';
}

function htmlBarisDH(chunk, mulai, tinggi, hadir) {
var h = '';
for (var i = 0; i < chunk.length; i++) {
var no = mulai + i + 1;
var genap = no % 2 === 0;
// Tanda tangan siswa hanya tercetak bila siswa dinyatakan hadir; letaknya sebaris dengan namanya (selang-seling kiri/tengah mengikuti nomor)
var gbr = (hadir && chunk[i][2] && hadir[chunk[i][0] + '|' + chunk[i][1]]) ? htmlImgTtdDrive(chunk[i][2], 'dok-ttd-siswa', 'left:' + (genap ? '39' : '10') + 'mm') : '';
h += '<tr style="height:' + tinggi + 'mm"><td class="c">' + no + '</td><td>' + esc(chunk[i][1]) + (chunk[i][0] ? ' <span class="dok-kls">(' + esc(chunk[i][0]) + ')</span>' : '') + '</td>' +
'<td class="ttd"><div class="dok-sel' + (genap ? ' tengah' : '') + '">' + no + '.</div>' + gbr + '</td></tr>';
}
return h;
}

function htmlTabelDH(chunk, mulai, tinggi, hadir) {
return '<table class="dok-tabel"><colgroup><col style="width:13mm"><col><col style="width:68mm"></colgroup>' +
'<thead><tr><th>No</th><th>Nama Siswa</th><th>Tanda Tangan</th></tr></thead><tbody>' + htmlBarisDH(chunk, mulai, tinggi, hadir) + '</tbody></table>';
}

// Pembagian halaman Daftar Hadir (A4, tinggi isi 296mm - margin 11mm atas/bawah). Hasil ukur di browser:
// ruang untuk baris siswa (mm) pada lembar pertama / lembar lanjutan, tanpa kaki tanda tangan; kaki setinggi +-44mm.
// Baris diisi sampai tepi margin bawah; tanda tangan hanya di lembar terakhir, tepat di bawah tabel.
var DH_TINGGI_BARIS = 5.6, DH_TINGGI_BARIS_MIN = 5.2, DH_TINGGI_BARIS_MAKS = 9;
var DH_RUANG_P1 = 196.7, DH_RUANG_LANJUT = 253.3, DH_TINGGI_KAKI = 44.3, DH_MIN_BARIS_TERAKHIR = 3;

function dhTinggiPas(ruang, jumlah) {
return Math.max(DH_TINGGI_BARIS_MIN, Math.min(DH_TINGGI_BARIS_MAKS, Math.floor(ruang / jumlah * 100) / 100));
}

// Mengembalikan [{n: jumlah baris, tinggi: tinggi baris (mm)}, ...] per lembar.
function dhBagiHalaman(n, ruangP1, ruangLanjut, tinggiKaki) {
var H = DH_TINGGI_BARIS;
var s1 = Math.floor((ruangP1 - tinggiKaki) / H);
if (n <= s1) return [{ n: n, tinggi: n ? dhTinggiPas(ruangP1 - tinggiKaki, n) : 8 }];
var c1 = Math.floor(ruangP1 / H), cN = Math.floor(ruangLanjut / H), sN = Math.floor((ruangLanjut - tinggiKaki) / H);
var P = 2;
while (c1 + (P - 2) * cN + sN < n) P++;
var cnt = [c1];
for (var i = 1; i < P - 1; i++) cnt.push(cN);
var terakhir = n - cnt.reduce(function(a, b) { return a + b; }, 0);
if (terakhir < DH_MIN_BARIS_TERAKHIR) {
var kurang = DH_MIN_BARIS_TERAKHIR - terakhir;
for (var k = cnt.length - 1; k >= 0 && kurang > 0; k--) { var ambil = Math.min(kurang, cnt[k] - 1); cnt[k] -= ambil; kurang -= ambil; }
terakhir = n - cnt.reduce(function(a, b) { return a + b; }, 0);
}
cnt.push(terakhir);
var hasil = [];
for (var h = 0; h < cnt.length; h++) {
var ruang = h === 0 ? ruangP1 : ruangLanjut;
hasil.push({ n: cnt[h], tinggi: h === cnt.length - 1 ? H : dhTinggiPas(ruang, cnt[h]) });
}
return hasil;
}

function htmlKakiDH(d) {
var tglDok = dkTanggalPanjang(d.tanggalDokumen);
function kolom(atas, peran, src, nama, nip, denganStempel, idDrive) {
return '<div class="a">' + atas + '</div><div class="p">' + peran + '</div><div class="g">' + htmlGambarTtd(src, denganStempel, idDrive) + '</div>' +
'<div class="nm"><span>' + dkTitik(nama, '..................') + '</span></div><div class="ni"><span>NIP. ' + dkTitik(nip, '..................') + '</span></div>';
}
return '<div class="dok-dh-kaki">' +
kolom('', 'Kepala Sekolah', 'ttd-kepsek.png', admDok.kepsek, admDok.nip, true) +
kolom('', 'Proktor', 'ttd-proktor.png', admDok.proktor, admDok.nipProktor) +
kolom('Surabaya, ' + dkTitik(tglDok, '..........'), 'Pengawas', d.ttd, d.pengawas, d.nip, false, idTtdGuruDH(d)) +
'</div>';
}

// Nama & NIP pada kaki selalu satu baris: lebar kolom dibagi menurut panjang teks, font nama/NIP diperkecil seperlunya
// (gambar tanda tangan tidak ikut berubah). Dipanggil setelah HTML masuk ke halaman yang terlihat.
function sesuaikanKakiDH(root) {
if (!root) return;
var daftar = root.querySelectorAll('.dok-dh-kaki');
for (var k = 0; k < daftar.length; k++) {
var kaki = daftar[k];
var nm = kaki.querySelectorAll('.nm'), ni = kaki.querySelectorAll('.ni');
if (nm.length !== 3 || ni.length !== 3) continue;
kaki.style.gridTemplateColumns = '';
for (var i = 0; i < 3; i++) { nm[i].style.fontSize = ''; ni[i].style.fontSize = ''; }
var lebar = [], jumlah = 0;
for (var j = 0; j < 3; j++) { var w = Math.max(nm[j].firstChild.offsetWidth, ni[j].firstChild.offsetWidth, 1); lebar.push(w); jumlah += w; }
var cs = window.getComputedStyle(kaki);
var jarak = (parseFloat(cs.columnGap) || 0) * 2 + 8;
var tersedia = kaki.clientWidth - jarak;
if (tersedia <= 0) continue;
kaki.style.gridTemplateColumns = 'minmax(0,' + lebar[0] + 'fr) minmax(0,' + lebar[1] + 'fr) minmax(0,' + lebar[2] + 'fr)';
if (jumlah > tersedia) {
var ukuran = (parseFloat(cs.fontSize) * Math.max(0.55, tersedia / jumlah)) + 'px';
for (var m = 0; m < 3; m++) { nm[m].style.fontSize = ukuran; ni[m].style.fontSize = ukuran; }
}
}
}

function htmlDaftarHadir(d) {
var peserta = pesertaDiRuang(d.ruang);
var n = peserta.length, halaman = [], tinggi = [];
var hadirSet = {}, kh = d.kehadiran;
if (typeof kh === 'string') kh = dkParseJson(kh, []);
if (kh && kh.length) { for (var hk = 0; hk < kh.length; hk++) hadirSet[kh[hk]] = true; }
var tahun = d.tahun || admDok.tahun, asesmen = d.asesmen || admDok.namaAsesmen;
var teksPembuka = 'Berikut adalah Daftar Hadir Peserta Asesmen ' + asesmen + ' Tahun Ajaran ' + tahun + '.';
var tambahPembuka = (Math.max(1, Math.ceil(teksPembuka.length / 92)) - 1) * 5.4;
var namaTerpanjang = Math.max(String(admDok.kepsek || '').length, String(admDok.proktor || '').length, String(d.pengawas || '').length);
var tambahKaki = (Math.max(1, Math.ceil(namaTerpanjang / 28)) - 1) * 4.6;
var bagi = dhBagiHalaman(n, DH_RUANG_P1 - tambahPembuka, DH_RUANG_LANJUT, DH_TINGGI_KAKI + tambahKaki), pos = 0;
for (var bi = 0; bi < bagi.length; bi++) { halaman.push(peserta.slice(pos, pos + bagi[bi].n)); pos += bagi[bi].n; tinggi.push(bagi[bi].tinggi); }
var dt = parseTanggalJadwal(d.tanggal);
var tglTeks = dt ? (HARI_ID[dt.getDay()] + ', ' + dt.getDate() + ' ' + BULAN_ID[dt.getMonth()] + ' ' + dt.getFullYear()) : '';
var waktu = (d.jamMulai || d.jamSelesai) ? ((d.jamMulai || '..') + ' - ' + (d.jamSelesai || '..') + ' WIB') : '';
function info(l, v) { return '<div class="dok-ir"><div class="dok-il">' + l + '</div><div class="dok-is">:</div><div class="dok-iv">' + dkTitik(v, '..................') + '</div></div>'; }
var kepala = htmlKopDokumen('DAFTAR HADIR ASESMEN', tahun) +
'<div style="margin-bottom:3mm;">' + info('Hari/Tanggal', tglTeks) + info('Waktu', waktu) + info('Ruang', d.ruang) + info('Mata Pelajaran', d.mapel) + '</div>' +
'<p class="dok-par" style="margin-bottom:2mm;">Berikut adalah Daftar Hadir Peserta Asesmen ' + dkTitik(asesmen, '..................') + ' Tahun Ajaran ' + dkTitik(tahun, '........') + '.</p>';
var html = '', mulai = 0;
for (var h = 0; h < halaman.length; h++) {
var pertama = h === 0, terakhir = h === halaman.length - 1;
html += '<div class="sheet-dok dok-flex">' + (pertama ? kepala : '<div class="dok-lanjut">DAFTAR HADIR ASESMEN - Ruang ' + esc(d.ruang) + ' - ' + esc(d.mapel) + ' (lanjutan)</div>');
if (n === 0) html += '<table class="dok-tabel"><thead><tr><th>No</th><th>Nama Siswa</th><th>Tanda Tangan</th></tr></thead><tbody><tr style="height:12mm"><td colspan="3" class="c">' + (d.ruang ? 'Belum ada peserta pada ruang ini.' : 'Pilih ruang untuk menampilkan daftar siswa.') + '</td></tr></tbody></table>';
else html += htmlTabelDH(halaman[h], mulai, tinggi[h], hadirSet);
mulai += halaman[h].length;
if (terakhir) html += htmlKakiDH(d);
html += '</div>';
}
return html;
}

// ---------- Unggah berkas ke Google Drive ----------
function siapkanBerkasUnggah(file, sesudah, gagal) {
var tipe = String(file.type || '').toLowerCase();
if (tipe === 'application/pdf') {
if (file.size > BATAS_BERKAS_MB * 1024 * 1024) { gagal('Ukuran PDF maksimal ' + BATAS_BERKAS_MB + ' MB.'); return; }
var rd = new FileReader();
rd.onload = function(e) { sesudah(file.name, 'application/pdf', String(e.target.result).replace(/^data:[^,]*,/, '')); };
rd.onerror = function() { gagal('Berkas tidak bisa dibaca.'); };
rd.readAsDataURL(file);
return;
}
if (tipe !== 'image/jpeg' && tipe !== 'image/png') { gagal('Format berkas harus PDF, JPG, atau PNG.'); return; }
var rd2 = new FileReader();
rd2.onload = function(e) {
var img = new Image();
img.onload = function() {
var s = Math.min(1, 1800 / Math.max(img.width, img.height));
var c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(img, 0, 0, c.width, c.height);
var url = c.toDataURL('image/jpeg', 0.82);
if (url.length * 0.75 > BATAS_BERKAS_MB * 1024 * 1024) { gagal('Foto terlalu besar. Gunakan foto yang lebih kecil.'); return; }
sesudah(String(file.name || 'foto').replace(/\.[^.]*$/, '') + '.jpg', 'image/jpeg', url.replace(/^data:[^,]*,/, ''));
};
img.onerror = function() { gagal('Gambar tidak bisa dibaca.'); };
img.src = e.target.result;
};
rd2.onerror = function() { gagal('Berkas tidak bisa dibaca.'); };
rd2.readAsDataURL(file);
}

function mintaUnggah(jenis, id) {
if (!id) { showToast("Simpan dulu sebelum mengunggah berkas.", "error"); return; }
targetUnggah = { jenis: jenis, id: id };
var inp = dkEl('inputUnggahBerkas'); inp.value = ''; inp.click();
}

function prosesUnggah(input) {
var f = input.files && input.files[0];
var t = targetUnggah;
input.value = '';
if (!f || !t) return;
targetUnggah = null;
showToast("Menyiapkan berkas...", "info");
siapkanBerkasUnggah(f, function(nama, mime, b64) {
showToast("Mengunggah ke Google Drive...", "info");
var jalan = google.script.run.withSuccessHandler(function(h) {
var daftar = t.jenis === 'ba' ? daftarBA : daftarDH;
for (var i = 0; i < daftar.length; i++) { if (daftar[i].id === t.id) { daftar[i].fileUrl = h.fileUrl; daftar[i].fileNama = h.fileNama; daftar[i].fileDiunggah = h.fileDiunggah; } }
if (t.jenis === 'ba') { if (baState.id === t.id) baState.fileUrl = h.fileUrl; renderListBA(); updateStatusBA(); }
else { if (dhState.id === t.id) dhState.fileUrl = h.fileUrl; renderListDH(); updateStatusDH(); }
showToast("Berkas berhasil diunggah.", "success");
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal mengunggah. Periksa koneksi lalu coba lagi."), "error");
});
if (t.jenis === 'ba') jalan.unggahBeritaAcara(t.id, nama, mime, b64); else jalan.unggahDaftarHadir(t.id, nama, mime, b64);
}, function(pesan) { showToast(pesan, "error"); });
}

function tautBerkas(r) {
return r.fileUrl ? '<a href="' + esc(r.fileUrl) + '" target="_blank" rel="noopener noreferrer" class="text-blue-600 font-semibold hover:underline"><i class="fa-solid fa-file-circle-check"></i> Lihat</a>' : '<span class="text-slate-400">Belum diunggah</span>';
}

var kelasTombolKecil = 'px-2 py-1 rounded-md border text-[11px] font-semibold inline-flex items-center gap-1 transition active:scale-95 whitespace-nowrap ';
function tombolAksi(fungsi, id, ikon, teks, warna) {
return '<button type="button" onclick="' + fungsi + '(\'' + esc(id) + '\')" title="' + teks + '" aria-label="' + teks + '" class="' + kelasTombolKecil + warna + '"><i class="fa-solid ' + ikon + '"></i><span class="aksi-teks">' + teks + '</span></button>';
}
function bungkusAksi(isi) {
return '<div class="aksi-wrap"><button type="button" class="aksi-toggle" onclick="this.parentNode.classList.toggle(\'buka\')" aria-label="Tampilkan atau sembunyikan tombol aksi">Aksi <i class="fa-solid fa-chevron-down"></i></button><div class="aksi-isi">' + isi + '</div></div>';
}

function perluDiisi(pesan, idField) {
showToast(pesan, "error");
var e = dkEl(idField);
if (e) { try { e.scrollIntoView({ behavior: 'smooth', block: 'center' }); e.focus(); } catch (x) {} }
}

// ---------- Penanda mode Edit dan jendela Lihat (pratinjau saja) ----------
function judulDokEdit(r) {
var t = 'Ruang ' + (r.ruang || '-') + ' - ' + (r.mapel || '-');
var tgl = teksTanggalJadwal(r.tanggal);
return tgl ? t + ' (' + tgl + ')' : t;
}

function bukaLihatDok(judul, html, sesudahTampil) {
dkEl('lihatDokJudul').textContent = judul;
dkEl('lihatDokIsi').innerHTML = html;
var m = dkEl('modalLihatDok'); m.classList.remove('hidden'); m.classList.add('flex');
if (sesudahTampil) sesudahTampil(dkEl('lihatDokIsi'));
skalakanPratinjau('lihatDokWadah', 'lihatDokIsi');
dkEl('lihatDokBody').scrollTop = 0;
}

function tutupLihatDok() {
var m = dkEl('modalLihatDok'); m.classList.add('hidden'); m.classList.remove('flex');
dkEl('lihatDokIsi').innerHTML = '';
}

window.addEventListener('resize', function() { var m = dkEl('modalLihatDok'); if (m && !m.classList.contains('hidden')) skalakanPratinjau('lihatDokWadah', 'lihatDokIsi'); });

// ---------- Daftar tersimpan: 5 daftar per halaman + navigasi halaman ----------
function htmlNavHalaman(fungsi, hal, total, dari, sampai, jumlah) {
var dasar = 'px-2.5 py-1 rounded-md border text-[11px] font-semibold transition active:scale-95 whitespace-nowrap ';
var aktif = 'bg-blue-600 border-blue-600 text-white';
var biasa = 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50';
var mati = 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed';
function tombol(n, isi, kelas, nonaktif) { return '<button type="button"' + (nonaktif ? ' disabled' : ' onclick="' + fungsi + '(' + n + ')"') + ' class="' + dasar + kelas + '">' + isi + '</button>'; }
var h = '<span class="text-[11px] md:text-xs text-slate-500">Menampilkan ' + dari + '-' + sampai + ' dari ' + jumlah + ' daftar (halaman ' + hal + ' dari ' + total + ')</span><div class="flex flex-wrap items-center gap-1">';
h += tombol(hal - 1, '<i class="fa-solid fa-chevron-left"></i> Sebelumnya', hal <= 1 ? mati : biasa, hal <= 1);
var tampilkan = {};
[1, total, hal - 1, hal, hal + 1].forEach(function(p) { if (p >= 1 && p <= total) tampilkan[p] = true; });
var terakhir = 0;
for (var p = 1; p <= total; p++) {
if (!tampilkan[p]) continue;
if (p - terakhir > 1) h += '<span class="px-1 text-slate-400 text-xs">&hellip;</span>';
h += tombol(p, p, p === hal ? aktif : biasa, false);
terakhir = p;
}
h += tombol(hal + 1, 'Berikutnya <i class="fa-solid fa-chevron-right"></i>', hal >= total ? mati : biasa, hal >= total);
return h + '</div>';
}

function gantiHalamanBA(n) { halamanBA = n; renderListBA(); }
function gantiHalamanDH(n) { halamanDH = n; renderListDH(); }

// ======================= BERITA ACARA =======================
function infoAdmBA() {
var e = dkEl('baInfoAdm'); if (!e) return;
e.innerHTML = 'Dari Administrasi: Tahun Ajaran <b>' + esc(admDok.tahun || '-') + '</b> &bull; Nama Asesmen (kegiatan) <b>' + esc(admDok.namaAsesmen || '-') + '</b> &bull; Proktor <b>' + esc(admDok.proktor || '-') + '</b> &bull; Penanggung Jawab <b>' + esc(admDok.kepsek || '-') + '</b>.';
}

function siapkanHalamanBA(pindahMenu) {
if (!baFormSiap || pindahMenu) { baFormSiap = true; formBaruBA(true); }
isiDropdownMapel('baMapel');
infoAdmBA();
muatAdmDok(function() { infoAdmBA(); renderPratinjauBA(); });
muatPesertaRuang(function() { aturRuangBA(); });
isiDropdownPengawas('ba');
muatDaftarGuru(function() { segarkanPengawas('ba'); renderPratinjauBA(); });
muatDaftarMapel(function() { isiDropdownMapel('baMapel'); });
muatListBA();
renderPratinjauBA();
}

// Tanda tangan pengawas Berita Acara diambil otomatis dari Data Guru (nama + NIP yang dipilih)
function infoTtdPengawasBA() {
var e = dkEl('baTtdPengawasInfo'); if (!e) return;
var nama = dkVal('baPengawas');
var dasar = 'text-[11px] md:text-xs rounded-lg px-3 py-2 border ';
if (!nama) { e.className = dasar + 'text-slate-600 bg-slate-50 border-slate-200'; e.textContent = 'Pilih nama pengawas.'; return; }
if (idTtdGuruDH({ pengawas: nama, nip: dkVal('baNip') })) { e.className = dasar + 'text-emerald-700 bg-emerald-50 border-emerald-200'; e.textContent = 'Tanda tangan ' + nama + ' tersimpan di Data Guru dan tercetak otomatis.'; }
else if (baState.ttd) { e.className = dasar + 'text-slate-600 bg-slate-50 border-slate-200'; e.textContent = 'Memakai tanda tangan gambar yang sudah melekat pada dokumen ini (belum ada di Data Guru).'; }
else { e.className = dasar + 'text-amber-800 bg-amber-50 border-amber-200'; e.textContent = 'Belum ada tanda tangan tersimpan untuk ' + nama + '. Minta admin mengisinya di menu Data Guru; sementara itu kolom tanda tangan pengawas tercetak kosong.'; }
}

function formBaruBA(awal) {
baState = { id: '', ttd: '', fileUrl: '', kegiatan: '', tidakHadir: [], manualHadir: false, manualTidak: false, kotor: false, menyimpan: false };
dkSet('baTanggal', dkIsoHariIni()); dkSet('baJamMulai', ''); dkSet('baJamSelesai', '');
dkSet('baRuang', ''); dkSet('baMapel', '');
dkSet('baSeharusnya', ''); dkSet('baHadir', ''); dkSet('baTidakHadir', ''); dkSet('baCatatan', '');
setPengawas('ba', '', '');
aturRuangBA();
updateStatusBA();
renderPratinjauBA();
}

function perubahanBA() { baState.kotor = true; updateStatusBA(); renderPratinjauBA(); }

function updateStatusBA(pesan) {
var e = dkEl('baStatus'); if (!e) return;
var edit = !!baState.id;
dkEl('baModeEdit').classList.toggle('hidden', !edit);
dkEl('baModeEditTeks').textContent = edit ? ('Mengedit: ' + (baState.judulEdit || '')) : '';
dkEl('baBtnBatal').classList.toggle('hidden', !edit);
dkEl('baBtnSimpanTeks').textContent = edit ? 'Simpan Perubahan' : 'Simpan';
var t = edit ? ('Mode edit, dokumen tersimpan (ID ' + baState.id + ').' + (baState.kotor ? ' Ada perubahan yang belum disimpan.' : '')) : 'Belum disimpan.';
if (baState.fileUrl) t += ' Berkas sudah diunggah.';
e.innerText = pesan || t;
}

function batalEditBA() {
formBaruBA();
showToast("Edit dibatalkan. Form dikosongkan.", "info");
}

function aturRuangBA(dariInput) {
var angka = dkRuang(dkVal('baRuang'));
if (!/^[0-9]+$/.test(angka)) angka = '';
var ada = angka ? pesertaDiRuang(angka) : [];
if (baState.id && !dariInput) { isiPilihanTidakHadir(ada, angka); return; }
dkSet('baSeharusnya', angka && pesertaRuangMuat ? String(ada.length) : '');
if (pesertaRuangMuat) {
var tersisa = [];
for (var i = 0; i < baState.tidakHadir.length; i++) {
var x = baState.tidakHadir[i], cocok = false;
for (var j = 0; j < ada.length; j++) { if (ada[j][1] === x.n && ada[j][0] === x.k) { cocok = true; break; } }
if (cocok) tersisa.push(x);
}
baState.tidakHadir = tersisa;
}
isiPilihanTidakHadir(ada, angka);
renderChipTidakHadir();
autoIsiJumlahBA();
}

function isiPilihanTidakHadir(ada, angka) {
var sel = dkEl('baPilihTidakHadir');
if (!angka) { sel.innerHTML = '<option value="">Isi nomor ruang dulu</option>'; return; }
if (!ada.length) { sel.innerHTML = '<option value="">' + (pesertaRuangMuat ? 'Tidak ada peserta di ruang ' + esc(angka) : 'Memuat peserta...') + '</option>'; return; }
var h = '<option value="">+ Pilih nama peserta yang tidak hadir</option>';
for (var i = 0; i < ada.length; i++) {
var sudah = false;
for (var j = 0; j < baState.tidakHadir.length; j++) { if (baState.tidakHadir[j].n === ada[i][1] && baState.tidakHadir[j].k === ada[i][0]) { sudah = true; break; } }
if (!sudah) h += '<option value="' + i + '">' + esc(ada[i][1]) + ' - ' + esc(ada[i][0]) + '</option>';
}
sel.innerHTML = h;
}

function tambahTidakHadirBA(nilai) {
if (nilai === '') return;
var ada = pesertaDiRuang(dkVal('baRuang'));
var p = ada[parseInt(nilai, 10)];
if (!p) return;
baState.tidakHadir.push({ n: p[1], k: p[0] });
isiPilihanTidakHadir(ada, dkVal('baRuang'));
renderChipTidakHadir();
autoIsiJumlahBA();
perubahanBA();
}

function hapusTidakHadirBA(i) {
baState.tidakHadir.splice(i, 1);
var ada = pesertaDiRuang(dkVal('baRuang'));
isiPilihanTidakHadir(ada, dkVal('baRuang'));
renderChipTidakHadir();
autoIsiJumlahBA();
perubahanBA();
}

function renderChipTidakHadir() {
var h = '';
for (var i = 0; i < baState.tidakHadir.length; i++) {
var x = baState.tidakHadir[i];
h += '<span class="dk-chip">' + esc(x.n) + (x.k ? ' (' + esc(x.k) + ')' : '') + '<button type="button" onclick="hapusTidakHadirBA(' + i + ')" title="Hapus">&times;</button></span>';
}
dkEl('baChipTidakHadir').innerHTML = h;
}

// Jumlah hadir/tidak hadir terisi otomatis selama belum diketik manual
function autoIsiJumlahBA() {
var ruang = dkVal('baRuang');
if (!ruang) return;
var seharusnya = dkAngka(dkVal('baSeharusnya'));
if (!baState.manualTidak) dkSet('baTidakHadir', String(baState.tidakHadir.length));
if (!baState.manualHadir && seharusnya !== null) { var t = dkAngka(dkVal('baTidakHadir')) || 0; dkSet('baHadir', String(Math.max(0, seharusnya - t))); }
}

function peringatanBA() {
var e = dkEl('baPeringatan');
var s = dkAngka(dkVal('baSeharusnya')), h = dkAngka(dkVal('baHadir')), t = dkAngka(dkVal('baTidakHadir'));
var p = [];
if (dkVal('baRuang') && pesertaRuangMuat && s === 0) p.push('Tidak ada peserta pada ruang ' + dkVal('baRuang') + ' di Data Peserta. Periksa nomor ruang.');
if (s !== null && h !== null && t !== null && (h + t) !== s) p.push('Hadir (' + h + ') + tidak hadir (' + t + ') = ' + (h + t) + ', tidak sama dengan jumlah seharusnya (' + s + ').');
if (t !== null && t !== baState.tidakHadir.length) p.push('Jumlah tidak hadir (' + t + ') berbeda dengan jumlah nama yang dipilih (' + baState.tidakHadir.length + ').');
e.innerHTML = p.length ? ('<i class="fa-solid fa-triangle-exclamation"></i> ' + p.join('<br><i class="fa-solid fa-triangle-exclamation"></i> ')) : '';
e.classList.toggle('hidden', !p.length);
}

function ambilDataBA() {
return {
id: baState.id, tanggal: dkVal('baTanggal'), jamMulai: dkVal('baJamMulai'), jamSelesai: dkVal('baJamSelesai'),
kegiatan: baState.kegiatan || admDok.namaAsesmen || '', ruang: dkRuang(dkVal('baRuang')), mapel: dkVal('baMapel'),
seharusnya: dkVal('baSeharusnya'), hadir: dkVal('baHadir'), tidakHadir: dkVal('baTidakHadir'),
namaTidakHadir: baState.tidakHadir.slice(), catatan: dkEl('baCatatan').value.replace(/\s+$/, ''),
pengawas: dkVal('baPengawas'), nip: dkVal('baNip'), ttd: baState.ttd
};
}

function validasiBA(d) {
if (!d.tanggal) return ['Tanggal pelaksanaan wajib diisi.', 'baTanggal'];
if (!d.jamMulai) return ['Jam mulai wajib diisi.', 'baJamMulai'];
if (!d.jamSelesai) return ['Jam selesai wajib diisi.', 'baJamSelesai'];
if (d.jamSelesai <= d.jamMulai) return ['Jam selesai harus setelah jam mulai.', 'baJamSelesai'];
if (!d.kegiatan) return ['Nama Asesmen belum diisi di Setting Ujian > Administrasi (dipakai untuk kegiatan yang diselenggarakan). Hubungi admin.', 'baInfoAdm'];
if (!/^[0-9]+$/.test(d.ruang) || parseInt(d.ruang, 10) < 1) return ['Ruang wajib diisi dengan angka.', 'baRuang'];
if (!d.mapel) return ['Mata pelajaran wajib dipilih.', 'baMapel'];
if (d.seharusnya === '') return ['Jumlah peserta seharusnya belum terisi. Tunggu data peserta dimuat atau periksa nomor ruang.', 'baRuang'];
if (d.hadir === '') return ['Jumlah peserta hadir wajib diisi.', 'baHadir'];
if (d.tidakHadir === '') return ['Jumlah peserta tidak hadir wajib diisi.', 'baTidakHadir'];
if (!d.pengawas) return ['Pilih pengawas, atau pilih Lainnya lalu isi namanya.', idKotakPengawas('ba')];
return null;
}

var tmrBA = null;
function renderPratinjauBA() {
clearTimeout(tmrBA);
tmrBA = setTimeout(function() {
if (!dkEl('baPratinjau')) return;
dkEl('baPratinjau').innerHTML = htmlBeritaAcara(ambilDataBA());
infoTtdPengawasBA();
skalakanPratinjau('baPratinjauWadah', 'baPratinjau');
peringatanBA();
}, 120);
}

function simpanBA() {
if (baState.menyimpan) return;
var d = ambilDataBA(), v = validasiBA(d);
if (v) { perluDiisi(v[0], v[1]); return; }
var btn = dkEl('baBtnSimpan');
baState.menyimpan = true; btn.disabled = true; btn.classList.add('opacity-60');
showToast("Menyimpan ke server...", "info");
function lepas() { baState.menyimpan = false; btn.disabled = false; btn.classList.remove('opacity-60'); }
google.script.run.withSuccessHandler(function(rek) {
lepas();
var diedit = !!d.id;
formBaruBA();
updateStatusBA(diedit ? 'Perubahan tersimpan. Form dikosongkan.' : 'Berita acara tersimpan. Form dikosongkan; dokumen ada di daftar di bawah.');
showToast(diedit ? "Perubahan berita acara tersimpan." : "Berita acara tersimpan.", "success");
muatListBA();
}).withFailureHandler(function(err) {
lepas();
showToast(pesanGalat(err, "Gagal menyimpan. Periksa koneksi lalu coba lagi."), "error");
}).simpanBeritaAcara(d);
}

function cetakBA() {
var d = ambilDataBA(), v = validasiBA(d);
if (v) { perluDiisi('Lengkapi dulu sebelum mencetak: ' + v[0], v[1]); return; }
if (baState.kotor || !baState.id) showToast("Dokumen dicetak. Jangan lupa klik Simpan agar data tersimpan di server.", "info");
cetakDokumenHtml(htmlBeritaAcara(d), 6000);
}

function muatListBA(tampilToast) {
google.script.run.withSuccessHandler(function(data) {
daftarBA = data || [];
renderListBA();
if (tampilToast) showToast("Daftar diperbarui.", "success");
}).withFailureHandler(function(err) {
dkEl('baListInfo').innerText = 'Gagal memuat daftar. Klik Segarkan untuk mencoba lagi.';
}).getListBeritaAcara();
}

function renderListBA() {
var cari = dkVal('baCari').toLowerCase();
if (cari !== cariBATerakhir) { cariBATerakhir = cari; halamanBA = 1; }
var h = '', tampil = 0;
var admin = currentUser && currentUser.role === 'admin';
var cocok = [];
for (var c = 0; c < daftarBA.length; c++) {
var teksCari = (daftarBA[c].tanggal + ' ' + daftarBA[c].ruang + ' ' + daftarBA[c].mapel + ' ' + daftarBA[c].pengawas).toLowerCase();
if (cari && teksCari.indexOf(cari) === -1) continue;
cocok.push(daftarBA[c]);
}
tampil = cocok.length;
var totalHal = Math.max(1, Math.ceil(tampil / BARIS_PER_HALAMAN));
if (halamanBA > totalHal) halamanBA = totalHal;
if (halamanBA < 1) halamanBA = 1;
var mulai = (halamanBA - 1) * BARIS_PER_HALAMAN, akhir = Math.min(tampil, mulai + BARIS_PER_HALAMAN);
for (var i = mulai; i < akhir; i++) {
var r = cocok[i];
h += '<tr class="hover:bg-slate-50"><td class="px-3 py-2 whitespace-nowrap">' + esc(teksTanggalJadwal(r.tanggal)) + '<div class="text-[10px] text-slate-400">' + esc(r.jamMulai) + ' - ' + esc(r.jamSelesai) + '</div></td>' +
'<td class="px-3 py-2 text-center font-bold">' + esc(r.ruang) + '</td><td class="px-3 py-2">' + esc(r.mapel) + '</td>' +
'<td class="px-3 py-2 text-center whitespace-nowrap">' + esc(r.hadir) + ' / ' + esc(r.tidakHadir) + '</td><td class="px-3 py-2">' + esc(r.pengawas) + '</td>' +
'<td class="px-3 py-2 whitespace-nowrap">' + tautBerkas(r) + '</td><td class="px-3 py-2">' + bungkusAksi(
tombolAksi('lihatBA', r.id, 'fa-eye', 'Lihat', 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100') +
tombolAksi('editBA', r.id, 'fa-pen-to-square', 'Edit', 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100') +
tombolAksi('cetakBAdariList', r.id, 'fa-print', 'Cetak', 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100') +
tombolAksi('unggahDariListBA', r.id, 'fa-cloud-arrow-up', 'Upload', 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50') +
(admin ? tombolAksi('hapusBA', r.id, 'fa-trash', 'Hapus', 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100') : '')) +
'</td></tr>';
}
if (!tampil) h = '<tr><td colspan="7" class="px-3 py-6 text-center text-slate-400">' + (daftarBA.length ? 'Tidak ada data yang cocok.' : 'Belum ada berita acara tersimpan.') + '</td></tr>';
dkEl('baListBody').innerHTML = h;
var navBA = dkEl('baListNav');
if (tampil > BARIS_PER_HALAMAN) { navBA.innerHTML = htmlNavHalaman('gantiHalamanBA', halamanBA, totalHal, mulai + 1, akhir, tampil); navBA.classList.remove('hidden'); } else { navBA.innerHTML = ''; navBA.classList.add('hidden'); }
dkEl('baListInfo').innerText = daftarBA.length + ' berita acara tersimpan di server' + (cari ? ' (' + tampil + ' cocok dengan pencarian)' : '') + '.';
}

function unggahDariListBA(id) { mintaUnggah('ba', id); }

function isiFormBA(r) {
baState = { id: r.id, judulEdit: judulDokEdit(r), ttd: r.ttd || '', fileUrl: r.fileUrl || '', kegiatan: r.kegiatan || '', tidakHadir: dkParseJson(r.namaTidakHadir, []), manualHadir: true, manualTidak: true, kotor: false, menyimpan: false };
if (Object.prototype.toString.call(baState.tidakHadir) !== '[object Array]') baState.tidakHadir = [];
dkSet('baTanggal', r.tanggal); dkSet('baJamMulai', r.jamMulai); dkSet('baJamSelesai', r.jamSelesai);
dkSet('baRuang', r.ruang);
isiDropdownMapel('baMapel'); var sel = dkEl('baMapel'); sel.value = r.mapel;
if (sel.value !== r.mapel) { var o = document.createElement('option'); o.value = r.mapel; o.textContent = r.mapel; sel.appendChild(o); sel.value = r.mapel; }
dkSet('baSeharusnya', r.seharusnya); dkSet('baHadir', r.hadir); dkSet('baTidakHadir', r.tidakHadir);
dkSet('baCatatan', r.catatan); setPengawas('ba', r.pengawas, r.nip);
var ada = pesertaDiRuang(r.ruang);
isiPilihanTidakHadir(ada, r.ruang); renderChipTidakHadir();
updateStatusBA(); renderPratinjauBA();
}

// Edit: satu-satunya jalan yang memuat dokumen ke form dan mengirim ID (menimpa dokumen tersebut)
function editBA(id) {
showToast("Memuat berita acara...", "info");
google.script.run.withSuccessHandler(function(r) {
isiFormBA(r);
try { dkEl('mainContentArea').scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
showToast("Mode edit. Ubah lalu klik Simpan Perubahan, atau Batal.", "success");
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal memuat berita acara."), "error");
}).getBeritaAcara(id);
}

// Lihat: hanya pratinjau di jendela terpisah; form dan baState tidak disentuh
function lihatBA(id) {
showToast("Memuat berita acara...", "info");
google.script.run.withSuccessHandler(function(r) {
function jalan() {
bukaLihatDok('Berita Acara - Ruang ' + r.ruang + ' - ' + r.mapel, htmlBeritaAcara({
tanggal: r.tanggal, jamMulai: r.jamMulai, jamSelesai: r.jamSelesai, kegiatan: r.kegiatan, ruang: r.ruang, mapel: r.mapel,
seharusnya: r.seharusnya, hadir: r.hadir, tidakHadir: r.tidakHadir, namaTidakHadir: dkParseJson(r.namaTidakHadir, []),
catatan: r.catatan, pengawas: r.pengawas, nip: r.nip, ttd: r.ttd
}));
}
if (guruMuat) jalan(); else muatDaftarGuru(jalan);
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal memuat berita acara."), "error");
}).getBeritaAcara(id);
}

function cetakBAdariList(id) {
showToast("Menyiapkan dokumen...", "info");
google.script.run.withSuccessHandler(function(r) {
function jalan() {
cetakDokumenHtml(htmlBeritaAcara({
tanggal: r.tanggal, jamMulai: r.jamMulai, jamSelesai: r.jamSelesai, kegiatan: r.kegiatan, ruang: r.ruang, mapel: r.mapel,
seharusnya: r.seharusnya, hadir: r.hadir, tidakHadir: r.tidakHadir, namaTidakHadir: dkParseJson(r.namaTidakHadir, []),
catatan: r.catatan, pengawas: r.pengawas, nip: r.nip, ttd: r.ttd
}), 6000);
}
if (guruMuat) jalan(); else muatDaftarGuru(jalan);
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal memuat berita acara."), "error");
}).getBeritaAcara(id);
}

function hapusBA(id) {
if (!window.confirm('Hapus berita acara ini dari server? Berkas yang sudah diunggah ke Drive tidak ikut terhapus.')) return;
google.script.run.withSuccessHandler(function() {
if (baState.id === id) formBaruBA();
muatListBA();
showToast("Berita acara dihapus.", "success");
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal menghapus."), "error");
}).hapusBeritaAcara(id);
}

// ======================= DAFTAR HADIR =======================
function siapkanHalamanDH(pindahMenu) {
// Admin dan guru memakai form yang sama (isi, centang kehadiran, simpan, cetak, upload)
dkEl('dhFormWrap').classList.remove('hidden');
dkEl('dhGuruInfo').classList.add('hidden');
dkEl('dhPratinjauBungkus').classList.remove('hidden');
if (!dhFormSiap || pindahMenu) { dhFormSiap = true; formBaruDH(true); }
isiDropdownMapel('dhMapel');
infoAdmDH();
muatAdmDok(function() { infoAdmDH(); renderPratinjauDH(); });
isiDropdownPengawas('dh');
muatDaftarGuru(function() { segarkanPengawas('dh'); renderPratinjauDH(); });
muatPesertaRuang(function() { isiDropdownRuangDH(); renderKehadiranDH(); renderPratinjauDH(); });
muatDaftarMapel(function() { isiDropdownMapel('dhMapel'); });
renderPratinjauDH();
muatListDH();
}

// ---------- Kehadiran siswa (dicentang guru) ----------
// Kunci siswa = "kelas|nama". Hanya siswa yang dicentang yang tanda tangannya (dari Data Peserta) ikut tercetak.
function kunciSiswaDH(p) { return p[0] + '|' + p[1]; }

function ruangDHBerubah() { dhState.hadir = {}; renderKehadiranDH(); perubahanDH(); }

function ringkasKehadiranDH() {
var e = dkEl('dhHadirRingkas'); if (!e) return;
var ruang = dkVal('dhRuang'), ps = ruang ? pesertaDiRuang(ruang) : [];
if (!ps.length) { e.textContent = ''; return; }
var hadir = 0, tanpa = 0;
for (var i = 0; i < ps.length; i++) { if (dhState.hadir[kunciSiswaDH(ps[i])]) { hadir++; if (!ps[i][2]) tanpa++; } }
e.textContent = '(hadir ' + hadir + ' dari ' + ps.length + ' siswa' + (tanpa ? ', ' + tanpa + ' belum punya tanda tangan' : '') + ')';
}

function renderKehadiranDH() {
var wadah = dkEl('dhDaftarHadirSiswa'); if (!wadah) return;
var ruang = dkVal('dhRuang'), ps = ruang ? pesertaDiRuang(ruang) : [];
if (!ruang || !ps.length) {
wadah.innerHTML = '<p class="px-3 py-4 text-xs text-slate-400 text-center">' + (ruang ? (pesertaRuangMuat ? 'Belum ada peserta pada ruang ini.' : 'Memuat data peserta...') : 'Pilih ruang untuk menampilkan daftar siswa.') + '</p>';
ringkasKehadiranDH();
return;
}
var h = '';
for (var i = 0; i < ps.length; i++) {
var k = kunciSiswaDH(ps[i]);
h += '<label class="flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-slate-50 text-xs md:text-sm">' +
'<input type="checkbox" class="w-5 h-5 accent-emerald-600 shrink-0" data-k="' + esc(k) + '"' + (dhState.hadir[k] ? ' checked' : '') + '>' +
'<span class="w-6 text-right text-slate-400 shrink-0">' + (i + 1) + '</span>' +
'<span class="flex-1 font-semibold text-slate-800">' + esc(ps[i][1]) + (ps[i][0] ? ' <span class="font-normal text-slate-400">(' + esc(ps[i][0]) + ')</span>' : '') + '</span>' +
(ps[i][2] ? '<i class="fa-solid fa-signature text-emerald-500" title="Tanda tangan tersedia"></i>' : '<i class="fa-solid fa-triangle-exclamation text-amber-500" title="Belum ada tanda tangan tersimpan"></i>') +
'</label>';
}
wadah.innerHTML = h;
ringkasKehadiranDH();
}

function dhCentang(e) {
var el = e && e.target;
if (!el || el.tagName !== 'INPUT') return;
var k = el.getAttribute('data-k');
if (!k) return;
if (el.checked) dhState.hadir[k] = true; else delete dhState.hadir[k];
ringkasKehadiranDH();
perubahanDH();
}

function dhTandaiSemua(hadir) {
var ps = pesertaDiRuang(dkVal('dhRuang'));
if (!ps.length) { showToast("Pilih ruang yang berisi peserta dulu.", "error"); return; }
dhState.hadir = {};
if (hadir) { for (var i = 0; i < ps.length; i++) dhState.hadir[kunciSiswaDH(ps[i])] = true; }
renderKehadiranDH();
perubahanDH();
}

// ID tanda tangan guru (Data Guru) untuk pengawas yang dipilih; nama + NIP dicocokkan seperti pada dropdown pengawas
function idTtdGuruDH(d) {
var kunci = normNamaGuru(d && d.pengawas);
if (!kunci) return '';
var nip = String((d && d.nip) || '').trim(), id = '';
for (var i = 0; i < daftarGuru.length; i++) {
if (normNamaGuru(daftarGuru[i][0]) !== kunci) continue;
if (!id || (nip && daftarGuru[i][1] === nip)) id = daftarGuru[i][2] || id;
}
return id;
}

function infoTtdPengawasDH() {
var e = dkEl('dhTtdPengawasInfo'); if (!e) return;
var nama = dkVal('dhPengawas');
if (!nama) { e.className = 'text-[11px] md:text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2'; e.textContent = 'Pilih nama pengawas.'; return; }
var ada = !!idTtdGuruDH({ pengawas: nama, nip: dkVal('dhNip') });
if (ada) { e.className = 'text-[11px] md:text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2'; e.textContent = 'Tanda tangan ' + nama + ' tersimpan di Data Guru dan tercetak otomatis di bawah tabel.'; }
else if (dhState.ttd) { e.className = 'text-[11px] md:text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2'; e.textContent = 'Memakai tanda tangan gambar yang sudah melekat pada dokumen ini (belum ada di Data Guru).'; }
else { e.className = 'text-[11px] md:text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2'; e.textContent = 'Belum ada tanda tangan tersimpan untuk ' + nama + '. Minta admin mengisinya di menu Data Guru; sementara itu kolom tanda tangan pengawas tercetak kosong.'; }
}

function infoAdmDH() {
var e = dkEl('dhInfoAdm'); if (!e) return;
e.innerHTML = 'Dari Administrasi: Nama Asesmen <b>' + esc(admDok.namaAsesmen || '-') + '</b> &bull; Tahun Ajaran <b>' + esc(admDok.tahun || '-') + '</b>.';
}

function isiDropdownRuangDH() {
var sel = dkEl('dhRuang'); var pilih = sel.value;
var rooms = daftarRuangAda();
if (pilih && rooms.indexOf(pilih) === -1) rooms.push(pilih);
var h = '<option value="">Pilih ruang</option>';
for (var i = 0; i < rooms.length; i++) { var jml = pesertaDiRuang(rooms[i]).length; h += '<option value="' + esc(rooms[i]) + '">Ruang ' + esc(rooms[i]) + ' (' + jml + ' siswa)</option>'; }
sel.innerHTML = h; sel.value = pilih;
}

function formBaruDH() {
dhState = { id: '', ttd: '', fileUrl: '', asesmen: '', tahun: '', kotor: false, menyimpan: false, hadir: {} };
dkSet('dhTanggal', dkIsoHariIni()); dkSet('dhJamMulai', ''); dkSet('dhJamSelesai', '');
dkSet('dhRuang', ''); dkSet('dhMapel', '');
dkSet('dhTglDok', dkIsoHariIni()); setPengawas('dh', '', '');
renderKehadiranDH();
updateStatusDH(); renderPratinjauDH();
}

function perubahanDH() { dhState.kotor = true; updateStatusDH(); renderPratinjauDH(); }

function updateStatusDH(pesan) {
var e = dkEl('dhStatus'); if (!e) return;
var edit = !!dhState.id;
dkEl('dhModeEdit').classList.toggle('hidden', !edit);
dkEl('dhModeEditTeks').textContent = edit ? ('Mengedit: ' + (dhState.judulEdit || '')) : '';
dkEl('dhBtnBatal').classList.toggle('hidden', !edit);
dkEl('dhBtnSimpanTeks').textContent = edit ? 'Simpan Perubahan' : 'Simpan';
var t = edit ? ('Mode edit, dokumen tersimpan (ID ' + dhState.id + ').' + (dhState.kotor ? ' Ada perubahan yang belum disimpan.' : '')) : 'Belum disimpan.';
if (dhState.fileUrl) t += ' Berkas sudah diunggah.';
e.innerText = pesan || t;
}

function batalEditDH() {
formBaruDH();
showToast("Edit dibatalkan. Form dikosongkan.", "info");
}

function ambilDataDH() {
return {
id: dhState.id, tanggal: dkVal('dhTanggal'), jamMulai: dkVal('dhJamMulai'), jamSelesai: dkVal('dhJamSelesai'),
ruang: dkVal('dhRuang'), mapel: dkVal('dhMapel'), asesmen: dhState.asesmen || admDok.namaAsesmen || '', tahun: dhState.tahun || admDok.tahun || '',
tanggalDokumen: dkVal('dhTglDok'), pengawas: dkVal('dhPengawas'), nip: dkVal('dhNip'), ttd: dhState.ttd,
kehadiran: Object.keys(dhState.hadir || {})
};
}

function validasiDH(d) {
if (!d.ruang) return ['Ruang wajib dipilih.', 'dhRuang'];
if (!d.mapel) return ['Mata pelajaran wajib dipilih.', 'dhMapel'];
if (!d.tanggalDokumen) return ['Tanggal dokumen wajib diisi.', 'dhTglDok'];
if (d.jamMulai && d.jamSelesai && d.jamSelesai <= d.jamMulai) return ['Waktu selesai harus setelah waktu mulai.', 'dhJamSelesai'];
if (pesertaRuangMuat && pesertaDiRuang(d.ruang).length === 0) return ['Ruang ' + d.ruang + ' belum memiliki peserta. Atur ruang di menu Data Peserta.', 'dhRuang'];
return null;
}

var tmrDH = null;
function renderPratinjauDH() {
clearTimeout(tmrDH);
tmrDH = setTimeout(function() {
if (!dkEl('dhPratinjau') || !(currentUser && (currentUser.role === 'admin' || currentUser.role === 'guru'))) return;
var d = ambilDataDH();
infoTtdPengawasDH();
dkEl('dhPratinjau').innerHTML = htmlDaftarHadir(d);
sesuaikanKakiDH(dkEl('dhPratinjau'));
skalakanPratinjau('dhPratinjauWadah', 'dhPratinjau');
var p = dkEl('dhPeringatan');
if (d.ruang && pesertaRuangMuat) { var n = pesertaDiRuang(d.ruang).length; p.innerHTML = '<i class="fa-solid fa-circle-info"></i> Ruang ' + esc(d.ruang) + ' berisi <b>' + n + '</b> siswa (otomatis dari Data Peserta).'; p.classList.remove('hidden'); }
else { p.classList.add('hidden'); }
}, 120);
}

function simpanDH() {
if (dhState.menyimpan) return;
var d = ambilDataDH(), v = validasiDH(d);
if (v) { perluDiisi(v[0], v[1]); return; }
var btn = dkEl('dhBtnSimpan');
dhState.menyimpan = true; btn.disabled = true; btn.classList.add('opacity-60');
showToast("Menyimpan ke server...", "info");
function lepas() { dhState.menyimpan = false; btn.disabled = false; btn.classList.remove('opacity-60'); }
google.script.run.withSuccessHandler(function(rek) {
lepas();
var diedit = !!d.id;
formBaruDH();
updateStatusDH(diedit ? 'Perubahan tersimpan. Form dikosongkan.' : 'Daftar hadir tersimpan. Form dikosongkan; dokumen ada di daftar di bawah.');
showToast(diedit ? "Perubahan daftar hadir tersimpan." : "Daftar hadir tersimpan.", "success");
muatListDH();
}).withFailureHandler(function(err) {
lepas();
showToast(pesanGalat(err, "Gagal menyimpan. Periksa koneksi lalu coba lagi."), "error");
}).simpanDaftarHadir(d);
}

function cetakDH() {
var d = ambilDataDH(), v = validasiDH(d);
if (v) { perluDiisi('Lengkapi dulu sebelum mencetak: ' + v[0], v[1]); return; }
if (dhState.kotor || !dhState.id) showToast("Dokumen dicetak. Jangan lupa klik Simpan agar data tersimpan di server.", "info");
cetakDokumenHtml(htmlDaftarHadir(d), 8000);
}

function muatListDH(tampilToast) {
google.script.run.withSuccessHandler(function(data) {
daftarDH = data || [];
renderListDH();
if (tampilToast) showToast("Daftar diperbarui.", "success");
}).withFailureHandler(function() {
dkEl('dhListInfo').innerText = 'Gagal memuat daftar. Klik Segarkan untuk mencoba lagi.';
}).getListDaftarHadir();
}

function renderListDH() {
var cari = dkVal('dhCari').toLowerCase();
if (cari !== cariDHTerakhir) { cariDHTerakhir = cari; halamanDH = 1; }
var admin = currentUser && currentUser.role === 'admin';
var h = '', tampil = 0;
var cocok = [];
for (var c = 0; c < daftarDH.length; c++) {
var teksCari = (daftarDH[c].tanggal + ' ' + daftarDH[c].ruang + ' ' + daftarDH[c].mapel + ' ' + daftarDH[c].pengawas).toLowerCase();
if (cari && teksCari.indexOf(cari) === -1) continue;
cocok.push(daftarDH[c]);
}
tampil = cocok.length;
var totalHal = Math.max(1, Math.ceil(tampil / BARIS_PER_HALAMAN));
if (halamanDH > totalHal) halamanDH = totalHal;
if (halamanDH < 1) halamanDH = 1;
var mulai = (halamanDH - 1) * BARIS_PER_HALAMAN, akhir = Math.min(tampil, mulai + BARIS_PER_HALAMAN);
for (var i = mulai; i < akhir; i++) {
var r = cocok[i];
h += '<tr class="hover:bg-slate-50"><td class="px-3 py-2 whitespace-nowrap">' + esc(teksTanggalJadwal(r.tanggal) || '-') + '</td>' +
'<td class="px-3 py-2 whitespace-nowrap">' + ((r.jamMulai || r.jamSelesai) ? esc(r.jamMulai || '..') + ' - ' + esc(r.jamSelesai || '..') : '-') + '</td>' +
'<td class="px-3 py-2 text-center font-bold">' + esc(r.ruang) + '</td><td class="px-3 py-2">' + esc(r.mapel) + '</td><td class="px-3 py-2">' + (esc(r.pengawas) || '-') + '</td>' +
'<td class="px-3 py-2 whitespace-nowrap">' + tautBerkas(r) + '</td><td class="px-3 py-2">' + bungkusAksi(
tombolAksi('lihatDH', r.id, 'fa-eye', 'Lihat', 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100') +
tombolAksi('editDH', r.id, 'fa-pen-to-square', 'Edit', 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100') + tombolAksi('cetakDHdariList', r.id, 'fa-print', 'Cetak', 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100') +
tombolAksi('unggahDariListDH', r.id, 'fa-cloud-arrow-up', 'Upload', 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50') +
(admin ? tombolAksi('hapusDH', r.id, 'fa-trash', 'Hapus', 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100') : '')) +
'</td></tr>';
}
if (!tampil) h = '<tr><td colspan="7" class="px-3 py-6 text-center text-slate-400">' + (daftarDH.length ? 'Tidak ada data yang cocok.' : 'Belum ada daftar hadir yang tersimpan.') + '</td></tr>';
dkEl('dhListBody').innerHTML = h;
var navDH = dkEl('dhListNav');
if (tampil > BARIS_PER_HALAMAN) { navDH.innerHTML = htmlNavHalaman('gantiHalamanDH', halamanDH, totalHal, mulai + 1, akhir, tampil); navDH.classList.remove('hidden'); } else { navDH.innerHTML = ''; navDH.classList.add('hidden'); }
dkEl('dhListInfo').innerText = daftarDH.length + ' daftar hadir tersimpan di server' + (cari ? ' (' + tampil + ' cocok dengan pencarian)' : '') + '.';
}

function unggahDariListDH(id) { mintaUnggah('dh', id); }

// Edit: satu-satunya jalan yang memuat dokumen ke form dan mengirim ID (menimpa dokumen tersebut)
function editDH(id) {
showToast("Memuat daftar hadir...", "info");
google.script.run.withSuccessHandler(function(r) {
var hadirBuka = {}, khBuka = dkParseJson(r.kehadiran, []);
for (var hb = 0; hb < khBuka.length; hb++) hadirBuka[khBuka[hb]] = true;
dhState = { id: r.id, judulEdit: judulDokEdit(r), ttd: r.ttd || '', fileUrl: r.fileUrl || '', asesmen: r.asesmen || '', tahun: r.tahun || '', kotor: false, menyimpan: false, hadir: hadirBuka };
dkSet('dhTanggal', r.tanggal); dkSet('dhJamMulai', r.jamMulai); dkSet('dhJamSelesai', r.jamSelesai);
isiDropdownRuangDH(); dkSet('dhRuang', r.ruang);
isiDropdownMapel('dhMapel'); var sel = dkEl('dhMapel'); sel.value = r.mapel;
if (sel.value !== r.mapel) { var o = document.createElement('option'); o.value = r.mapel; o.textContent = r.mapel; sel.appendChild(o); sel.value = r.mapel; }
dkSet('dhTglDok', r.tanggalDokumen);
setPengawas('dh', r.pengawas, r.nip);
renderKehadiranDH();
updateStatusDH(); renderPratinjauDH();
try { dkEl('mainContentArea').scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
showToast("Mode edit. Ubah lalu klik Simpan Perubahan, atau Batal.", "success");
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal memuat daftar hadir."), "error");
}).getDaftarHadir(id);
}

// Lihat: hanya pratinjau di jendela terpisah; form dan dhState tidak disentuh
function lihatDH(id) {
showToast("Memuat daftar hadir...", "info");
var siap = function() {
google.script.run.withSuccessHandler(function(r) {
bukaLihatDok('Daftar Hadir - Ruang ' + r.ruang + ' - ' + r.mapel, htmlDaftarHadir({
tanggal: r.tanggal, jamMulai: r.jamMulai, jamSelesai: r.jamSelesai, ruang: r.ruang, mapel: r.mapel,
asesmen: r.asesmen, tahun: r.tahun, tanggalDokumen: r.tanggalDokumen, pengawas: r.pengawas, nip: r.nip, ttd: r.ttd, kehadiran: r.kehadiran
}), sesuaikanKakiDH);
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal memuat daftar hadir."), "error");
}).getDaftarHadir(id);
};
if (pesertaRuangMuat && admDok.tahun && guruMuat) siap(); else { muatAdmDok(function() { muatDaftarGuru(function() { if (pesertaRuangMuat) siap(); else muatPesertaRuang(siap); }); }); }
}

function cetakDHdariList(id) {
showToast("Menyiapkan dokumen...", "info");
var siap = function() {
google.script.run.withSuccessHandler(function(r) {
cetakDokumenHtml(htmlDaftarHadir({
tanggal: r.tanggal, jamMulai: r.jamMulai, jamSelesai: r.jamSelesai, ruang: r.ruang, mapel: r.mapel,
asesmen: r.asesmen, tahun: r.tahun, tanggalDokumen: r.tanggalDokumen, pengawas: r.pengawas, nip: r.nip, ttd: r.ttd, kehadiran: r.kehadiran
}), 8000);
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal memuat daftar hadir."), "error");
}).getDaftarHadir(id);
};
if (pesertaRuangMuat && admDok.tahun && guruMuat) siap(); else { muatAdmDok(function() { muatDaftarGuru(function() { if (pesertaRuangMuat) siap(); else muatPesertaRuang(siap); }); }); }
}

function hapusDH(id) {
if (!window.confirm('Hapus daftar hadir ini dari server? Berkas yang sudah diunggah ke Drive tidak ikut terhapus.')) return;
google.script.run.withSuccessHandler(function() {
if (dhState.id === id) formBaruDH();
muatListDH();
showToast("Daftar hadir dihapus.", "success");
}).withFailureHandler(function(err) {
showToast(pesanGalat(err, "Gagal menghapus."), "error");
}).hapusDaftarHadir(id);
}

// ======================================================================
// MENU "KODE RESET" (Tahap C): guru hanya melihat dan menyalin; admin juga bisa mengganti.
// Kode dipakai siswa untuk membuka layar ujian yang terkunci karena pelanggaran (di aplikasi APK).
// Hak akses sebenarnya dijaga server (Code.gs); tampilan di sini hanya mengikuti peran.
// ======================================================================
var kodeResetMuat = 0;
function kodeResetEl() {
var el = document.getElementById('view-shared-kode');
if (!el) {
el = document.createElement('div'); el.id = 'view-shared-kode'; el.className = 'tab-content max-w-6xl mx-auto mt-2';
var induk = document.getElementById('view-shared-hasil').parentNode; induk.appendChild(el);
}
return el;
}
function siapkanHalamanKode() {
var el = kodeResetEl(); el.classList.add('active');
var admin = currentUser && currentUser.role === 'admin';
el.innerHTML = '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;max-width:520px;">' +
'<h3 style="margin:0 0 6px 0;font-size:18px;font-weight:700;color:#1e293b;"><i class="fa-solid fa-key" style="color:#2563eb;"></i> Kode Reset Ujian</h3>' +
'<p style="margin:0 0 14px 0;font-size:13px;color:#64748b;">Berikan kode ini kepada siswa yang layar ujiannya terkunci karena pelanggaran. Setelah kode dimasukkan, hitungan pelanggaran siswa itu kembali ke 0 dan jawaban Form tidak hilang.</p>' +
'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><span id="kodeResetNilai" style="font:700 26px monospace;letter-spacing:2px;color:#0f172a;background:#f1f5f9;border-radius:10px;padding:8px 16px;min-width:120px;text-align:center;">...</span>' +
'<button type="button" id="kodeResetSalin" onclick="salinKodeReset()" style="background:#e2e8f0;color:#334155;border:0;border-radius:10px;padding:10px 14px;font-weight:700;" disabled><i class="fa-solid fa-copy"></i> Salin</button></div>' +
'<p id="kodeResetInfo" style="margin:10px 0 0 0;font-size:13px;color:#64748b;"></p>' +
(admin ?
'<div style="margin-top:18px;padding-top:16px;border-top:1px solid #e2e8f0;"><label for="kodeResetBaru" style="display:block;font-size:13px;font-weight:700;color:#334155;margin-bottom:6px;">Ganti kode (4 sampai 8 karakter, tanpa spasi)</label>' +
'<div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="kodeResetBaru" type="text" maxlength="8" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="flex:1 1 140px;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;font-size:16px;">' +
'<button type="button" id="kodeResetSimpan" onclick="simpanKodeReset()" style="background:#2563eb;color:#ffffff;border:0;border-radius:10px;padding:10px 16px;font-weight:700;">Simpan Kode Baru</button></div>' +
'<p style="margin:8px 0 0 0;font-size:12px;color:#64748b;">Kode baru berlaku seketika dan kode lama langsung tidak bisa dipakai. Huruf besar dan kecil dibedakan.</p></div>'
: '<p style="margin:14px 0 0 0;font-size:12px;color:#64748b;">Hanya admin yang dapat mengganti kode.</p>') +
'</div>';
var seri = ++kodeResetMuat;
google.script.run
.withSuccessHandler(function(r) { if (seri === kodeResetMuat) tampilKodeReset(r); })
.withFailureHandler(function() { if (seri === kodeResetMuat) { dkEl('kodeResetNilai').textContent = '-'; dkEl('kodeResetInfo').textContent = 'Gagal memuat dari server. Buka menu ini lagi.'; } })
.getKodeReset();
}
function tampilKodeReset(r) {
var nilai = dkEl('kodeResetNilai'), info = dkEl('kodeResetInfo'), salin = dkEl('kodeResetSalin');
if (!nilai || !r) return;
if (r.status === 'success' && r.diatur) { nilai.textContent = r.kode; salin.disabled = false; info.textContent = ''; }
else { nilai.textContent = '-'; salin.disabled = true; info.textContent = (currentUser.role === 'admin') ? 'Kode Reset belum diatur. Isi kode baru di bawah.' : 'Kode Reset belum diatur oleh admin.'; }
}
function salinKodeReset() {
var kode = dkEl('kodeResetNilai').textContent;
if (!kode || kode === '-' || kode === '...') return;
var t = document.createElement('textarea'); t.value = kode; document.body.appendChild(t); t.select();
try { document.execCommand('copy'); showToast('Kode Reset disalin!', 'success'); } catch (e) { showToast('Gagal menyalin. Salin manual.', 'error'); }
document.body.removeChild(t);
}
function simpanKodeReset() {
var inp = dkEl('kodeResetBaru'), btn = dkEl('kodeResetSimpan'), kode = inp.value;
if (kode.length < 4 || kode.length > 8 || /\s/.test(kode)) { showToast('Kode harus 4 sampai 8 karakter, tanpa spasi.', 'error'); return; }
btn.disabled = true;
google.script.run
.withSuccessHandler(function(r) {
btn.disabled = false;
if (r && r.status === 'success') { inp.value = ''; tampilKodeReset({ status: 'success', diatur: true, kode: r.kode }); showToast('Kode Reset diganti. Kode lama tidak berlaku lagi.', 'success'); }
else { showToast((r && r.message) ? r.message : 'Gagal menyimpan kode.', 'error'); }
})
.withFailureHandler(function() { btn.disabled = false; showToast('Gagal terhubung ke server. Coba lagi.', 'error'); })
.setKodeReset(kode);
}

// ======================================================================
// MENU "TOKEN": guru dan admin melihat token masuk Form yang sedang berlaku, beserta hitung mundur.
// Token berganti tiap 15 menit (menit 00, 15, 30, 45) dan berlaku untuk semua kelas dan semua mapel yang aktif.
// Hitung mundur dijalankan di browser dari sisa detik yang dikirim server; server hanya ditanya saat menu dibuka
// dan sekali tiap token berganti (dengan jeda acak 0-1,5 detik agar banyak guru tidak menembak bersamaan).
// ======================================================================
var tokenAkhirMs = 0, tokenDurasi = 900, tokenPewaktu = null, tokenSedangMuat = false;
function tokenEl() {
var el = document.getElementById('view-shared-token');
if (!el) {
el = document.createElement('div'); el.id = 'view-shared-token'; el.className = 'tab-content max-w-6xl mx-auto mt-2';
var induk = document.getElementById('view-shared-hasil').parentNode; induk.appendChild(el);
}
return el;
}
function siapkanHalamanToken() {
var el = tokenEl(); el.classList.add('active');
tokenAkhirMs = 0;
el.innerHTML = '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;max-width:520px;">' +
'<h3 style="margin:0 0 6px 0;font-size:18px;font-weight:700;color:#1e293b;"><i class="fa-solid fa-ticket" style="color:#2563eb;"></i> Token Masuk Form</h3>' +
'<p style="margin:0 0 14px 0;font-size:13px;color:#64748b;">Siswa mengetik token ini setiap akan membuka Form mata pelajaran. Token berganti tiap 15 menit dan berlaku untuk semua kelas dan semua mapel yang aktif. Siswa yang sudah berada di dalam Form tidak perlu mengetik ulang.</p>' +
'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><span id="tokenNilai" style="font:700 30px monospace;letter-spacing:4px;color:#0f172a;background:#f1f5f9;border-radius:10px;padding:8px 16px;min-width:150px;text-align:center;">...</span>' +
'<button type="button" id="tokenSalin" onclick="salinToken()" style="background:#e2e8f0;color:#334155;border:0;border-radius:10px;padding:10px 14px;font-weight:700;" disabled><i class="fa-solid fa-copy"></i> Salin</button>' +
'<button type="button" onclick="tokenMuat()" style="background:#ffffff;color:#334155;border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;font-weight:700;"><i class="fa-solid fa-arrows-rotate"></i> Segarkan</button></div>' +
'<div style="margin-top:14px;font-size:14px;font-weight:700;color:#334155;">Berganti dalam <span id="tokenSisa" style="font:700 18px monospace;">--:--</span></div>' +
'<div style="margin-top:6px;height:8px;background:#e2e8f0;border-radius:9999px;overflow:hidden;"><div id="tokenBar" style="height:100%;width:0;background:#2563eb;transition:width 1s linear;"></div></div>' +
'<p id="tokenInfo" style="margin:10px 0 0 0;font-size:13px;color:#b91c1c;font-weight:600;"></p>' +
'</div>';
tokenMuat();
if (!tokenPewaktu) tokenPewaktu = setInterval(tokenTick, 1000);
}
function tokenMuat() {
if (tokenSedangMuat) return;
tokenSedangMuat = true;
google.script.run
.withSuccessHandler(function(r) { tokenSedangMuat = false; tokenTampil(r); })
.withFailureHandler(function() { tokenSedangMuat = false; tokenAkhirMs = 0; tokenTampil({ status: 'error', message: 'Gagal memuat dari server. Periksa sinyal, lalu tekan Segarkan.' }); })
.getTokenSaatIni();
}
function tokenTampil(r) {
var nilai = dkEl('tokenNilai'), info = dkEl('tokenInfo'), salin = dkEl('tokenSalin');
if (!nilai || !r) return;
if (r.status === 'success') {
nilai.textContent = r.token; salin.disabled = false; info.textContent = '';
tokenDurasi = r.durasi || 900; tokenAkhirMs = Date.now() + r.sisa * 1000;
tokenTick();
} else {
nilai.textContent = '-'; salin.disabled = true; tokenAkhirMs = 0;
info.textContent = r.message || 'Token tidak tersedia.';
dkEl('tokenSisa').textContent = '--:--'; dkEl('tokenBar').style.width = '0';
}
}
function tokenTick() {
var el = document.getElementById('view-shared-token');
if (!el || !el.classList.contains('active')) { clearInterval(tokenPewaktu); tokenPewaktu = null; return; }
if (!tokenAkhirMs) return;
var sisa = Math.ceil((tokenAkhirMs - Date.now()) / 1000);
if (sisa <= 0) {
tokenAkhirMs = 0;
dkEl('tokenSisa').textContent = '00:00'; dkEl('tokenBar').style.width = '0'; dkEl('tokenNilai').textContent = '...'; dkEl('tokenSalin').disabled = true;
setTimeout(function() { tokenMuat(); }, Math.floor(Math.random() * 1500));
return;
}
var s = dkEl('tokenSisa');
s.textContent = ('0' + Math.floor(sisa / 60)).slice(-2) + ':' + ('0' + (sisa % 60)).slice(-2);
s.style.color = sisa <= 60 ? '#b91c1c' : '#334155';
dkEl('tokenBar').style.width = Math.max(0, Math.min(100, sisa / tokenDurasi * 100)) + '%';
}
function salinToken() {
var kode = dkEl('tokenNilai').textContent;
if (!kode || kode === '-' || kode === '...') return;
var t = document.createElement('textarea'); t.value = kode; document.body.appendChild(t); t.select();
try { document.execCommand('copy'); showToast('Token disalin!', 'success'); } catch (e) { showToast('Gagal menyalin. Salin manual.', 'error'); }
document.body.removeChild(t);
}
