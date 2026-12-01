const trail = document.querySelector('#costume-trail');
const questions = [
  {
    id: 'uyghur', answer: '维吾尔族',
    options: ['蒙古族', '维吾尔族', '柯尔克孜族'],
    alt: '一顶带几何绣纹的小花帽',
    clue: '观察帽顶的形状和绣纹。哪一个展区收录了这顶花帽？',
    explanation: '这是乌鲁木齐的多帕花帽。展项记录了这件花帽的具体出处，类似的小帽也见于其他地区。'
  },
  {
    id: 'li', answer: '黎族',
    options: ['黎族', '傣族', '侗族'],
    alt: '平铺的织物裙，图案由多条横向纹带组成',
    clue: '沿着横向织纹观察。哪一个展区收录了这件海南筒裙？',
    explanation: '这件筒裙出自海南润黎服饰传统。工匠把连续纹样织进布面，展开后能看到纹带逐层排列。'
  },
  {
    id: 'hezhen', answer: '赫哲族',
    options: ['鄂伦春族', '鄂温克族', '赫哲族'],
    alt: '浅色外衣，衣襟和衣缘带深色装饰',
    clue: '看衣身的质地和衣襟边饰。哪一个展区收录了这张鱼皮衣照片？',
    explanation: '这件鱼皮外衣陈列于上海博物馆。鱼皮经过处理、拼接和缝制，衣缘使用颜色较深的装饰。'
  },
  {
    id: 'dai', answer: '傣族',
    options: ['傣族', '壮族', '黎族'],
    alt: '带菱格纹和多色纵向条纹的裙装织物',
    clue: '对照图中的菱格与彩色条纹。哪一个展区收录了云南省博物馆的这件筒裙？',
    explanation: '云南省博物馆把这件藏品标为傣族筒裙。对比上一件润黎筒裙，可以看到相近的器形承载了不同的纹样安排。'
  }
];

const activity = trail.querySelector('.costume-trail-activity');
const image = trail.querySelector('#trail-photo');
const credit = trail.querySelector('#trail-credit');
const progress = trail.querySelector('#trail-progress');
const prompt = trail.querySelector('#trail-question');
const choices = trail.querySelector('#trail-choices');
const feedback = trail.querySelector('#trail-feedback');
const next = trail.querySelector('#trail-next');
const readMore = trail.querySelector('#trail-read');
let position = 0;
let correct = 0;
let recorded = false;

function renderQuestion(focus = false) {
  const question = questions[position];
  const archive = document.querySelector(`#people-${question.id} [data-costume-reference]`);
  image.alt = question.alt;
  image.src = archive.querySelector('img').getAttribute('src');
  credit.replaceChildren(archive.querySelector('small').cloneNode(true));
  progress.textContent = `第 ${position + 1} 题 · 共 ${questions.length} 题`;
  prompt.textContent = question.clue;
  feedback.textContent = '';
  feedback.removeAttribute('data-result');
  next.hidden = true;
  readMore.hidden = true;
  recorded = false;
  choices.replaceChildren(...question.options.map(name => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => recordAnswer(name));
    return button;
  }));
  if (focus) prompt.focus();
}

function recordAnswer(name) {
  if (recorded) return;
  recorded = true;
  const question = questions[position];
  const isCorrect = name === question.answer;
  if (isCorrect) correct++;
  for (const button of choices.children) {
    button.setAttribute('aria-disabled', 'true');
    if (button.textContent === question.answer) button.dataset.answer = 'correct';
    else if (button.textContent === name) button.dataset.answer = 'selected';
  }
  feedback.dataset.result = isCorrect ? 'correct' : 'review';
  feedback.textContent = `${isCorrect ? '答对了。' : `这件藏品对应${question.answer}展区。`}${question.explanation}`;
  next.textContent = position === questions.length - 1 ? '查看结果' : '下一题';
  next.hidden = false;
  readMore.href = `#people-${question.id}`;
  readMore.textContent = `进入${question.answer}陈列`;
  readMore.hidden = false;
}

next.addEventListener('click', () => {
  if (position === questions.length) {
    position = 0;
    correct = 0;
    renderQuestion(true);
  } else if (++position === questions.length) {
    progress.textContent = '导览完成';
    prompt.textContent = `答对 ${correct}／${questions.length} 题`;
    choices.replaceChildren();
    feedback.textContent = '再看一遍，试着留意服饰的轮廓、织纹和藏品出处。';
    feedback.removeAttribute('data-result');
    next.textContent = '再玩一次';
    readMore.hidden = true;
    prompt.focus();
  } else {
    renderQuestion(true);
  }
});

renderQuestion();
activity.hidden = false;
