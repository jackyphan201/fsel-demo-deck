/* Thiết lập buổi demo + ghi chép câu hỏi, nhận xét.
   Mọi dữ liệu chỉ lưu trong trình duyệt đang mở (localStorage), không gửi đi đâu.
   File này phải nạp TRƯỚC script chính trong index.html: nó lọc slide theo đối tượng rồi mới dựng deck. */
(function(){
  var K = {cfg: 'fsel.demo.cfg', notes: 'fsel.demo.notes', slide: 'fsel.demo.slide', draft: 'fsel.demo.draft'};
  var mem = {};
  function read(k, d){
    try { var v = localStorage.getItem(k); if (v !== null) return JSON.parse(v); } catch(e){}
    return k in mem ? mem[k] : d;
  }
  function write(k, v){
    mem[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; }
  }

  var DEFAULT = {school: '', aud: 'cd', date: '', people: [{name: 'Phan Huy Thành Long', role: 'Phát triển sản phẩm, FSEL'}]};
  var saved = read(K.cfg, null);
  var cfg = Object.assign({}, DEFAULT, saved || {});
  if (!Array.isArray(cfg.people)) cfg.people = DEFAULT.people;
  var NOTES_ONLY = /[?&]ghichep=1\b/.test(location.search);
  var AUD = {cd: 'Cao đẳng, đại học', pt: 'Trường phổ thông'};
  var TYPES = {q: 'Câu hỏi', c: 'Nhận xét', t: 'Việc cần làm'};

  function el(tag, cls, text){
    var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n;
  }
  function vnDate(iso){ var p = (iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + ('0'+(d.getMonth()+1)).slice(-2) + '-' + ('0'+d.getDate()).slice(-2); }

  /* ---------- 1. Đối tượng: lọc slide, đổi cách gọi ---------- */
  [].forEach.call(document.querySelectorAll('[data-aud]'), function(n){
    if (n.getAttribute('data-aud') !== cfg.aud) n.parentNode.removeChild(n);
  });
  if (cfg.aud === 'cd') {
    var swap = function(s){
      return s.replace(/học sinh/g, 'sinh viên').replace(/Học sinh/g, 'Sinh viên')
              .replace(/giáo viên chủ nhiệm/g, 'giảng viên phụ trách').replace(/Giáo viên chủ nhiệm/g, 'Giảng viên phụ trách');
    };
    var w = document.createTreeWalker(document.getElementById('deck'), NodeFilter.SHOW_TEXT), tn;
    while ((tn = w.nextNode())) { var s2 = swap(tn.nodeValue); if (s2 !== tn.nodeValue) tn.nodeValue = s2; }
    ['data-title', 'data-shots'].forEach(function(a){
      [].forEach.call(document.querySelectorAll('#deck [' + a + ']'), function(n){
        var v = n.getAttribute(a); if (swap(v) !== v) n.setAttribute(a, swap(v));
      });
    });
  }

  /* ---------- 2. Đánh số slide tự động: 01.., A1.., B1.., C1.. ---------- */
  var part = '', count = 0;
  [].forEach.call(document.querySelectorAll('.slide'), function(s){
    if (s.classList.contains('divider')) { part = part === '' ? 'A' : 'B'; count = 0; return; }
    if (s.getAttribute('data-part') && part !== s.getAttribute('data-part')) { part = s.getAttribute('data-part'); count = 0; }
    var n = s.querySelector('.kicker .num'); if (!n) return;
    count++; n.textContent = part ? part + count : ('0' + count).slice(-2);
  });

  /* ---------- 3. Điền tên trường, người trình bày ---------- */
  function apply(){
    var val = {school: cfg.school.trim(), date: vnDate(cfg.date)};
    [].forEach.call(document.querySelectorAll('#deck [data-f]'), function(n){ n.textContent = val[n.getAttribute('data-f')] || ''; });
    [].forEach.call(document.querySelectorAll('#deck [data-if]'), function(n){
      var c = n.getAttribute('data-if'), neg = c[0] === '!'; if (neg) c = c.slice(1);
      n.style.display = (!!val[c] !== neg) ? '' : 'none';
    });
    [].forEach.call(document.querySelectorAll('#deck [data-who]'), function(box){
      box.textContent = '';
      cfg.people.forEach(function(p){
        if (!p.name.trim() && !p.role.trim()) return;
        var c = el('div', 'person');
        if (p.role.trim()) c.appendChild(el('span', 'role', p.role.trim()));
        if (p.name.trim()) c.appendChild(el('b', '', p.name.trim()));
        box.appendChild(c);
      });
    });
    [].forEach.call(document.querySelectorAll('.slide.cover'), function(s){ s.classList.toggle('long', val.school.length > 42 || cfg.people.length > 3); });
  }
  apply();

  /* ---------- 4. Bảng thiết lập ---------- */
  var setup = document.getElementById('setup'), sForm = setup.querySelector('form'), pBox = document.getElementById('sPeople');
  function personRow(p){
    var r = el('div', 'prow');
    var n = el('input'); n.type = 'text'; n.placeholder = 'Họ và tên'; n.value = p.name; n.setAttribute('aria-label', 'Họ và tên'); n.className = 'pn'; n.maxLength = 60;
    var o = el('input'); o.type = 'text'; o.placeholder = 'Vị trí, ví dụ: Giám đốc FSEL'; o.value = p.role; o.setAttribute('aria-label', 'Vị trí'); o.className = 'pr'; o.maxLength = 80;
    var x = el('button', 'x', '×'); x.type = 'button'; x.title = 'Bỏ người này'; x.setAttribute('aria-label', 'Bỏ người này');
    x.onclick = function(){ r.parentNode.removeChild(r); };
    r.appendChild(o); r.appendChild(n); r.appendChild(x); return r;
  }
  function openSetup(){
    document.getElementById('sSchool').value = cfg.school;
    document.getElementById('sDate').value = cfg.date || today();
    [].forEach.call(sForm.elements.aud, function(r){ r.checked = r.value === cfg.aud; });
    pBox.textContent = ''; (cfg.people.length ? cfg.people : [{name: '', role: ''}]).forEach(function(p){ pBox.appendChild(personRow(p)); });
    warned = false; sWarn.hidden = true;
    setup.classList.add('on'); document.getElementById('sSchool').focus();
  }
  var sWarn = document.getElementById('sWarn'), warned = false;
  function closeSetup(){ setup.classList.remove('on'); }
  document.getElementById('sAdd').onclick = function(){ var r = personRow({name: '', role: ''}); pBox.appendChild(r); r.querySelector('.pr').focus(); };
  document.getElementById('sCancel').onclick = function(){ if (!saved) { saved = cfg; write(K.cfg, cfg); } closeSetup(); };
  sForm.onsubmit = function(e){
    e.preventDefault();
    var newSchool = document.getElementById('sSchool').value.trim(), left = notes().length;
    if (left && cfg.school && newSchool !== cfg.school && !warned) {
      warned = true; sWarn.hidden = false;
      sWarn.textContent = 'Còn ' + left + ' ghi chép của ' + cfg.school + '. Nếu đây là buổi demo khác, hãy đóng bảng này, tải ghi chép về rồi xoá. Nếu chỉ sửa tên trường, bấm Lưu lần nữa.';
      return;
    }
    var before = cfg.aud;
    cfg = {
      school: document.getElementById('sSchool').value.trim(),
      date: document.getElementById('sDate').value,
      aud: [].filter.call(sForm.elements.aud, function(r){ return r.checked; })[0].value,
      people: [].map.call(pBox.children, function(r){ return {name: r.querySelector('.pn').value.trim(), role: r.querySelector('.pr').value.trim()}; })
                .filter(function(p){ return p.name || p.role; })
    };
    saved = cfg;
    var ok = write(K.cfg, cfg);
    if (before !== cfg.aud && ok) { location.hash = '#1'; location.reload(); return; }
    apply(); render(); closeSetup();
    if (api.onChange) api.onChange();
  };

  /* ---------- 5. Ghi chép ---------- */
  var rec = document.getElementById('rec'), rText = document.getElementById('rText'), rWho = document.getElementById('rWho'),
      rList = document.getElementById('rList'), rNow = document.getElementById('rNow'), rMsg = document.getElementById('rMsg');
  var type = 'q', editing = null;
  function notes(){ var n = read(K.notes, []); return Array.isArray(n) ? n : []; }
  function saveNotes(n){ if (!write(K.notes, n)) say('Trình duyệt không cho lưu. Hãy tải về trước khi đóng trang.'); render(); }
  function say(m){ rMsg.textContent = m; }
  function curSlide(){ return read(K.slide, {n: 1, t: ''}); }

  function setType(k){
    type = k;
    [].forEach.call(document.querySelectorAll('#rTypes button'), function(b){ var on = b.getAttribute('data-k') === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  [].forEach.call(document.querySelectorAll('#rTypes button'), function(b){ b.onclick = function(){ setType(b.getAttribute('data-k')); rText.focus(); }; });
  setType('q');

  rText.value = read(K.draft, '') || '';
  rText.oninput = function(){ write(K.draft, rText.value); };
  function addNote(){
    var x = rText.value.trim(); if (!x) { rText.focus(); return; }
    var n = notes(), s = curSlide();
    if (editing) {
      n.forEach(function(r){ if (r.id === editing) { r.x = x; r.w = rWho.value.trim(); r.k = type; } });
      stopEdit();
    } else {
      n.push({id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), k: type, x: x, w: rWho.value.trim(), n: s.n, t: s.t, at: new Date().toISOString(), done: false});
    }
    rText.value = ''; write(K.draft, ''); say('Đã lưu.'); saveNotes(n); rText.focus();
  }
  function stopEdit(){ editing = null; document.getElementById('rAdd').textContent = 'Lưu ghi chép'; }
  document.getElementById('rAdd').onclick = addNote;
  rText.addEventListener('keydown', function(e){ if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); addNote(); } });

  function hhmm(iso){ var d = new Date(iso); return ('0'+d.getHours()).slice(-2) + ':' + ('0'+d.getMinutes()).slice(-2); }
  function render(){
    var n = notes(), s = curSlide();
    rNow.textContent = s.t ? 'Đang ở slide ' + s.n + ' · ' + s.t : '';
    var badge = document.getElementById('recCount'); if (badge) badge.textContent = n.length ? ' ' + n.length : '';
    document.getElementById('rTotal').textContent = n.length ? n.length + ' ghi chép' : 'Chưa có ghi chép';
    ['rDoc', 'rCsv', 'rClear'].forEach(function(i){ document.getElementById(i).disabled = !n.length; });
    rList.textContent = '';
    n.slice().reverse().forEach(function(r){
      var li = el('li', 'k-' + r.k + (r.done ? ' done' : ''));
      var h = el('div', 'h'); h.appendChild(el('span', 'kt', TYPES[r.k])); h.appendChild(el('span', 'meta', hhmm(r.at) + ' · slide ' + r.n));
      li.appendChild(h); li.appendChild(el('p', '', r.x)); if (r.w) li.appendChild(el('div', 'meta', 'Người nêu: ' + r.w));
      var a = el('div', 'act');
      if (r.k !== 'c') {
        var lb = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!r.done;
        cb.onchange = function(){ var m = notes(); m.forEach(function(q){ if (q.id === r.id) q.done = cb.checked; }); saveNotes(m); };
        lb.appendChild(cb); lb.appendChild(document.createTextNode(r.k === 'q' ? ' Đã trả lời' : ' Đã xong')); a.appendChild(lb);
      }
      var ed = el('button', '', 'Sửa'); ed.type = 'button';
      ed.onclick = function(){ editing = r.id; rText.value = r.x; rWho.value = r.w; setType(r.k); document.getElementById('rAdd').textContent = 'Lưu thay đổi'; rText.focus(); };
      var de = el('button', '', 'Xoá'); de.type = 'button';
      de.onclick = function(){
        if (de.textContent === 'Xoá') { de.textContent = 'Bấm lại để xoá'; setTimeout(function(){ de.textContent = 'Xoá'; }, 3000); return; }
        if (editing === r.id) stopEdit(); saveNotes(notes().filter(function(q){ return q.id !== r.id; }));
      };
      a.appendChild(ed); a.appendChild(de); li.appendChild(a); rList.appendChild(li);
    });
  }

  /* tải về */
  function slug(s){ return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function fname(ext){ return ['Tong-hop-demo-FSEL', slug(cfg.school), cfg.date || today()].filter(Boolean).join('_') + ext; }
  function dl(name, mime, text){
    var u = URL.createObjectURL(new Blob(['\ufeff' + text], {type: mime + ';charset=utf-8'}));
    var a = el('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(u); }, 5000); say('Đã tải ' + name);
  }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }).replace(/\n/g, '<br>'); }
  function status(r){ return r.k === 'c' ? '' : r.k === 'q' ? (r.done ? 'Đã trả lời' : 'Chưa trả lời') : (r.done ? 'Đã xong' : 'Chưa xong'); }
  function people(){ return cfg.people.map(function(p){ return [p.name, p.role].filter(Boolean).join(' - '); }); }
  function docHtml(){
    var n = notes(), open = n.filter(function(r){ return r.k !== 'c' && !r.done; }).length;
    var h = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Tổng hợp buổi demo FSEL</title>' +
      '<style>body{font-family:Arial,sans-serif;font-size:11pt}h1{font-size:18pt;color:#444ce7}h2{font-size:13pt;margin-top:18pt}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:5pt;vertical-align:top;text-align:left}th{background:#e8eaff}</style></head><body>' +
      '<h1>Tổng hợp buổi demo FSEL</h1><p><b>Trường:</b> ' + esc(cfg.school || 'Chưa điền') + '<br><b>Ngày:</b> ' + esc(vnDate(cfg.date) || vnDate(today())) +
      '<br><b>Người trình bày:</b> ' + esc(people().join('; ')) + '<br><b>Số ghi chép:</b> ' + n.length + ' (còn ' + open + ' mục chưa xử lý)</p>';
    ['q', 'c', 't'].forEach(function(k){
      var g = n.filter(function(r){ return r.k === k; }); if (!g.length) return;
      h += '<h2>' + TYPES[k] + ' (' + g.length + ')</h2><table><tr><th>STT</th><th>Nội dung</th><th>Người nêu</th><th>Khi đang ở slide</th><th>Giờ</th>' + (k === 'c' ? '' : '<th>Trạng thái</th>') + '</tr>';
      g.forEach(function(r, i){ h += '<tr><td>' + (i+1) + '</td><td>' + esc(r.x) + '</td><td>' + esc(r.w) + '</td><td>' + r.n + '. ' + esc(r.t) + '</td><td>' + hhmm(r.at) + '</td>' + (k === 'c' ? '' : '<td>' + status(r) + '</td>') + '</tr>'; });
      h += '</table>';
    });
    return h + '</body></html>';
  }
  function csvCell(v){ v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function csvText(){
    var rows = [['STT', 'Loại', 'Nội dung', 'Người nêu', 'Slide', 'Tên slide', 'Giờ', 'Trạng thái', 'Trường', 'Ngày']];
    notes().forEach(function(r, i){ rows.push([i+1, TYPES[r.k], r.x, r.w, r.n, r.t, hhmm(r.at), status(r), cfg.school, vnDate(cfg.date)]); });
    return rows.map(function(r){ return r.map(csvCell).join(','); }).join('\r\n');
  }
  document.getElementById('rDoc').onclick = function(){ dl(fname('.doc'), 'application/msword', docHtml()); };
  document.getElementById('rCsv').onclick = function(){ dl(fname('.csv'), 'text/csv', csvText()); };
  var rClear = document.getElementById('rClear');
  rClear.onclick = function(){
    if (!rClear.classList.contains('sure')) {
      rClear.classList.add('sure'); rClear.textContent = 'Xoá hết, không lấy lại được?';
      setTimeout(function(){ rClear.classList.remove('sure'); rClear.textContent = 'Xoá để ghi buổi mới'; }, 4000); return;
    }
    rClear.classList.remove('sure'); rClear.textContent = 'Xoá để ghi buổi mới'; stopEdit(); saveNotes([]); say('Đã xoá.');
  };

  function toggleRec(on){
    var v = on == null ? !document.body.classList.contains('rec') : on;
    document.body.classList.toggle('rec', v); if (v) { render(); rText.focus(); } else { rText.blur(); }
    if (api.onLayout) api.onLayout();
  }
  document.getElementById('rClose').onclick = function(){ toggleRec(false); };
  document.getElementById('rPop').onclick = function(){
    var w = window.open(location.pathname + '?ghichep=1', 'fselGhiChep', 'width=460,height=820');
    if (w) toggleRec(false); else say('Trình duyệt đang chặn cửa sổ mới. Hãy cho phép rồi bấm lại.');
  };
  window.addEventListener('storage', function(e){
    if (e.key === K.notes || e.key === K.slide) render();
    if (e.key === K.cfg && NOTES_ONLY) { cfg = Object.assign({}, DEFAULT, read(K.cfg, {})); render(); }
  });

  var api = window.Demo = {
    notesOnly: NOTES_ONLY,
    openSetup: openSetup, closeSetup: closeSetup, toggleRec: toggleRec,
    setupOpen: function(){ return setup.classList.contains('on'); },
    inset: function(){ return document.body.classList.contains('rec') && window.innerWidth > 1000 ? 400 : 0; },
    slide: function(n, t){ if (!NOTES_ONLY) { write(K.slide, {n: n, t: t}); render(); } }
  };
  render();
  if (NOTES_ONLY) { document.body.classList.add('notesonly', 'rec'); document.title = 'Ghi chép demo FSEL'; }
  else if (!saved) openSetup();
})();
