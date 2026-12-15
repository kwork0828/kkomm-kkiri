/* 꿈끼리 소개 - 문의 메일 작성 도우미 (입력 내용은 어디에도 저장하지 않음) */
(function(){
  var EMAIL = 'lovesj1978@naver.com';
  var form = document.getElementById('ask-form');
  if (!form) return;
  var msg = document.getElementById('ask-msg');
  var nameEl = document.getElementById('ask-name');
  var telEl = document.getElementById('ask-tel');
  var fromEl = document.getElementById('ask-from');
  var topicErr = document.getElementById('topic-err');
  var msgErr = document.getElementById('msg-err');
  var status = document.getElementById('ask-status');
  var steps = document.querySelectorAll('.ab-progress li');
  var HINTS = {
    'AI 강의 수강': '예) 매주 엑셀 보고서 정리에 시간이 많이 들어요. 실전반 베이직과 스탠다드 중 무엇이 맞을까요?',
    '기업 교육·출강': '예) 직원 15명 대상 생성형 AI 입문 교육, 2월 중 3시간 정도 희망합니다.',
    'AI/AX 자동화 구축': '예) 매일 주문을 모아 택배사에 올리는 일을 줄이고 싶어요. 쓰는 프로그램: 엑셀, 이카운트',
    '아직 잘 모르겠어요': '하는 일과 줄이고 싶은 일을 편하게 적어 주세요.'
  };

  function topic(){
    var c = form.querySelector('input[name=topic]:checked');
    return c ? c.value : '';
  }
  function update(){
    var t = topic();
    if (t && HINTS[t]) msg.placeholder = HINTS[t];
    if (steps[0]) steps[0].classList.toggle('done', !!t);
    if (steps[1]) steps[1].classList.toggle('done', msg.value.trim().length >= 5);
    if (t) topicErr.textContent = '';
    if (msg.value.trim()) msgErr.textContent = '';
  }
  function subject(){ return '[꿈끼리AI] ' + (topic() || '상담') + ' 문의'; }
  function body(){
    var lines = ['[문의할 일] ' + topic()];
    if (nameEl.value.trim()) lines.push('[이름·회사] ' + nameEl.value.trim());
    if (telEl.value.trim()) lines.push('[연락받을 번호] ' + telEl.value.replace(/[^0-9]/g, ''));
    if (fromEl.value) lines.push('[알게 된 경로] ' + fromEl.value);
    lines.push('', '[문의 내용]', msg.value.trim(), '', '(꿈끼리AI 홈페이지 꿈끼리 소개 페이지에서 작성)');
    return lines.join('\r\n');
  }
  function valid(){
    var ok = true;
    if (!topic()) {
      topicErr.textContent = '문의할 일을 하나 골라 주세요.';
      form.querySelector('input[name=topic]').focus();
      ok = false;
    }
    if (msg.value.trim().length < 2) {
      msgErr.textContent = '문의 내용을 적어 주세요.';
      if (ok) msg.focus();
      ok = false;
    }
    return ok;
  }

  form.addEventListener('change', update);
  msg.addEventListener('input', update);
  telEl.addEventListener('input', function(){ telEl.value = telEl.value.replace(/[^0-9-]/g, ''); });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!valid()) return;
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(body());
    status.textContent = '메일 앱에 내용을 채웠어요. 메일 앱이 열리지 않으면 ‘내용 복사’를 누른 뒤 ' + EMAIL + ' 로 보내 주세요.';
  });

  document.getElementById('ask-copy').addEventListener('click', function(){
    if (!valid()) return;
    var text = '받는 사람: ' + EMAIL + '\n제목: ' + subject() + '\n\n' + body().replace(/\r\n/g, '\n');
    function done(){ status.textContent = '문의 내용을 복사했어요. ' + EMAIL + ' 로 붙여 넣어 보내 주세요.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function(){ fallback(text); done(); });
    } else { fallback(text); done(); }
  });
  function fallback(text){
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(ta);
  }
  update();
})();
