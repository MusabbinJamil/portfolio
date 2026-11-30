// ---- THEME ----
// Dark is the default for every visitor (data-theme="dark" is set on <html>).
// A visitor's own "light" choice is remembered under a new key, so choices saved by the
// old light-by-default site no longer apply.
var THEME_KEY = 'theme-v2';

function setThemeIcon(theme) {
  var btn = document.querySelector('.theme-toggle');
  if (btn) btn.innerHTML = theme === 'dark' ? '&#9728;' : '&#9790;';
}

function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme');
  var next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  setThemeIcon(next);
}

(function () {
  var saved = null;
  try {
    localStorage.removeItem('theme');
    saved = localStorage.getItem(THEME_KEY);
  } catch (e) {}
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    setThemeIcon('light');
  }
})();

// ---- MOBILE MENU ----
function toggleMenu(btn) {
  var open = document.querySelector('.nav-links').classList.toggle('open');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

document.querySelectorAll('.nav-links a').forEach(function (a) {
  a.addEventListener('click', function () {
    document.querySelector('.nav-links').classList.remove('open');
    document.querySelector('.hamburger').setAttribute('aria-expanded', 'false');
  });
});

// ---- INTRO VIDEO ----
// The page shows a still frame; Loom only loads (and starts playing with sound) after a click,
// so no Loom controls or silent preview appear while the page is loading.
(function () {
  var SHARE_URL = 'https://www.loom.com/share/46da717a3f8e4e2eb6c1d2d7221cdc0f';
  var EMBED_URL = 'https://www.loom.com/embed/46da717a3f8e4e2eb6c1d2d7221cdc0f' +
    '?autoplay=1&hideEmbedTopBar=true&hide_owner=true&hide_share=true&hide_title=true';
  var modal = document.getElementById('videoModal');
  var frame = document.getElementById('videoFrame');

  function openVideo(e) {
    if (e) e.preventDefault();
    if (!modal || typeof modal.showModal !== 'function') {
      window.open(SHARE_URL, '_blank', 'noopener');
      return;
    }
    frame.innerHTML = '';
    var iframe = document.createElement('iframe');
    iframe.src = EMBED_URL;
    iframe.title = 'Introduction video: Musab Bin Jamil';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.setAttribute('allowfullscreen', '');
    frame.appendChild(iframe);
    modal.showModal();
  }

  document.querySelectorAll('[data-play-intro]').forEach(function (el) {
    el.addEventListener('click', openVideo);
  });
  if (!modal) return;
  modal.addEventListener('close', function () { frame.innerHTML = ''; });
  modal.querySelector('.video-close').addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.open) modal.close();
  });
})();

// ---- SKILL SEARCH ----
(function () {
  var input = document.getElementById('skillSearch');
  var status = document.getElementById('searchStatus');
  var list = document.getElementById('searchResults');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  if (!input) return;

  // A recruiter's keyword -> the words that actually appear in my experience
  var RELATED = {
    'rag': ['rag', 'retrieval-augmented', 'faiss', 'vector', 'embedding', 'semantic search', 'bm25', 'langchain', 'question answering'],
    'llm': ['llm', 'openai', 'gpt', 'language model', 'langchain', 'prompt'],
    'nlp': ['nlp', 'text analytics', 'bert', 'roberta', 'sentiment', 'spacy', 'transformer', 'question answering', 'langchain'],
    'cyber security': ['security', 'phishing', 'jwt', 'authentication', 'ssl', 'tls', 'private subnet'],
    'aws': ['aws', 'ec2', 'rds', 'boto3', 'load balancer', 'acm', 'vpc'],
    'gcp': ['gcp', 'cloud run', 'cloud sql', 'google cloud'],
    'cloud': ['aws', 'gcp', 'cloud run', 'cloud sql', 'ec2', 'rds', 'terraform', 'ovh', 'cloudflare'],
    'devops': ['devops', 'docker', 'jenkins', 'terraform', 'infrastructure as code', 'deployment'],
    'docker': ['docker', 'container'],
    'terraform': ['terraform', 'infrastructure as code'],
    'machine learning': ['machine learning', 'classification', 'clustering', 'regression', 'resampling', 'gmm', 'pca', 'bayesian'],
    'deep learning': ['deep learning', 'cnn', 'neural', 'dqn', 'bert', 'roberta', 'transformer', 'keras', 'pytorch'],
    'reinforcement learning': ['reinforcement', 'dqn', 'evolutionary'],
    'etl': ['etl', 'airflow', 'star schema', 'warehous', 'olap', 'migration'],
    'sql': ['sql', 'postgresql', 'oracle', 'database', 'pg_trgm', 'materialized view'],
    'postgresql': ['postgresql', 'postgres', 'pg_trgm', 'materialized view'],
    'healthcare': ['healthcare', 'medication', 'medflo', 'insurance', 'medical'],
    'e-commerce': ['ecommerce', 'e-commerce', 'shopify', 'shopee', 'lazada', 'tiktok shop', 'marketplace', 'courier'],
    'frontend': ['react', 'flutter', 'dash', 'streamlit', 'html', 'css', 'javascript', 'frontend'],
    'full stack': ['full stack', 'react', 'flutter', 'django', 'fastapi', 'frontend', 'backend'],
    'api': ['api', 'rest', 'webhook', 'integration'],
    'bayesian': ['bayesian', 'probabilistic'],
    'python': ['python', 'django', 'fastapi', 'flask'],
    'ai': ['ai', 'llm', 'openai', 'gpt', 'machine learning', 'deep learning', 'reinforcement', 'nlp'],
    'data science': ['data science', 'machine learning', 'analytics', 'warehous', 'clustering', 'classification']
  };
  var ALIASES = {
    'llms': 'llm', 'large language models': 'llm', 'large language model': 'llm', 'genai': 'llm', 'gen ai': 'llm',
    'generative ai': 'llm', 'chatgpt': 'llm', 'openai': 'llm',
    'retrieval augmented generation': 'rag', 'retrieval-augmented generation': 'rag', 'vector search': 'rag',
    'vector database': 'rag', 'embeddings': 'rag',
    'cybersecurity': 'cyber security', 'cyber-security': 'cyber security', 'security': 'cyber security',
    'infosec': 'cyber security', 'cyber': 'cyber security', 'information security': 'cyber security',
    'amazon web services': 'aws', 'google cloud': 'gcp', 'google cloud platform': 'gcp',
    'ci/cd': 'devops', 'cicd': 'devops', 'ci cd': 'devops', 'infrastructure as code': 'terraform', 'iac': 'terraform',
    'ml': 'machine learning', 'dl': 'deep learning', 'rl': 'reinforcement learning', 'neural networks': 'deep learning',
    'artificial intelligence': 'ai', 'data engineering': 'etl', 'data pipelines': 'etl', 'data warehousing': 'etl',
    'postgres': 'postgresql', 'database': 'sql', 'databases': 'sql',
    'ecommerce': 'e-commerce', 'e commerce': 'e-commerce',
    'health': 'healthcare', 'healthtech': 'healthcare', 'health tech': 'healthcare', 'medical': 'healthcare',
    'front end': 'frontend', 'front-end': 'frontend', 'fullstack': 'full stack', 'full-stack': 'full stack',
    'rest': 'api', 'rest api': 'api', 'rest apis': 'api', 'apis': 'api', 'integrations': 'api',
    'natural language processing': 'nlp', 'text analytics': 'nlp'
  };
  var KIND_ORDER = { 'Experience': 0, 'Project': 1, 'Coursework': 2, 'Research': 3, 'Skills': 4 };

  var items = Array.prototype.slice.call(document.querySelectorAll('.searchable')).map(function (el, i) {
    var titleEl = el.querySelector('.item-title');
    var descEl = el.querySelector('.exp-desc, .project-desc, .edu-details, .skill-card p') || el;
    var visible = el.textContent.replace(/\s+/g, ' ').trim();
    return {
      el: el, order: i, kind: el.getAttribute('data-kind') || '',
      title: titleEl ? titleEl.textContent.replace(/:$/, '').trim() : '',
      desc: descEl.textContent.replace(/\s+/g, ' ').trim(),
      visible: visible,
      all: (visible + ' ' + (el.getAttribute('data-keywords') || '')).toLowerCase()
    };
  });

  function norm(q) { return q.toLowerCase().replace(/\s+/g, ' ').trim(); }

  function termRegex(t) {
    var esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // short words like RAG, AI, AWS must be whole words ("rag" should not match "storage")
    return /^[a-z0-9]{1,4}$/.test(t) ? new RegExp('\\b' + esc + 's?\\b', 'i') : new RegExp(esc, 'i');
  }

  function snippetNodes(text, regexes) {
    var m = null;
    for (var i = 0; i < regexes.length && !m; i++) m = regexes[i].exec(text);
    var frag = document.createDocumentFragment();
    if (!m) {
      frag.appendChild(document.createTextNode(text.length > 170 ? text.slice(0, 170) + '...' : text));
      return frag;
    }
    var start = Math.max(0, m.index - 70), end = Math.min(text.length, m.index + m[0].length + 110);
    frag.appendChild(document.createTextNode((start > 0 ? '...' : '') + text.slice(start, m.index)));
    var mark = document.createElement('mark');
    mark.textContent = m[0];
    frag.appendChild(mark);
    frag.appendChild(document.createTextNode(text.slice(m.index + m[0].length, end) + (end < text.length ? '...' : '')));
    return frag;
  }

  function setUrl(q) {
    try {
      history.replaceState(null, '', location.pathname + (q ? '?q=' + encodeURIComponent(q) : '') + location.hash);
    } catch (e) {}
  }

  function run(raw) {
    var q = norm(raw);
    chips.forEach(function (c) { c.setAttribute('aria-pressed', norm(c.textContent) === q && q ? 'true' : 'false'); });
    list.innerHTML = '';
    status.textContent = '';
    setUrl(raw.trim());
    if (!q) return;

    var key = ALIASES[q] || q;
    var terms = RELATED[key];
    var matchFn;
    if (terms) {
      var rx = terms.map(termRegex);
      matchFn = function (it) { return rx.some(function (r) { return r.test(it.all); }); };
    } else {
      var words = q.split(' ').filter(Boolean);
      terms = [q].concat(words.length > 1 ? words : []);
      var phrase = termRegex(q), wordRx = words.map(termRegex);
      matchFn = function (it) { return phrase.test(it.all) || wordRx.every(function (r) { return r.test(it.all); }); };
    }
    var regexes = terms.map(termRegex);

    var hits = items.filter(matchFn).sort(function (a, b) {
      return (KIND_ORDER[a.kind] - KIND_ORDER[b.kind]) || (a.order - b.order);
    });

    var label = raw.trim();
    if (!hits.length) {
      status.innerHTML = '';
      status.appendChild(document.createTextNode('Nothing for "' + label + '" yet. Try a related term, or '));
      var mail = document.createElement('a');
      mail.href = 'mailto:musabjamil3@gmail.com?subject=' + encodeURIComponent('Question about ' + label);
      mail.textContent = 'email me';
      status.appendChild(mail);
      status.appendChild(document.createTextNode(' to ask.'));
      return;
    }
    var strong = document.createElement('strong');
    strong.textContent = hits.length + (hits.length === 1 ? ' place' : ' places');
    status.appendChild(strong);
    status.appendChild(document.createTextNode(' where I have worked with "' + label + '"' +
      (RELATED[key] && RELATED[key].length > 1 ? ' or related tools' : '') + ':'));

    hits.forEach(function (it) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + it.el.id;
      var kind = document.createElement('span');
      kind.className = 'result-kind';
      kind.textContent = it.kind;
      var title = document.createElement('span');
      title.className = 'result-title';
      title.textContent = it.title;
      var snip = document.createElement('span');
      snip.className = 'result-snippet';
      var hasVisibleHit = regexes.some(function (r) { return r.test(it.desc); });
      snip.appendChild(snippetNodes(hasVisibleHit ? it.desc : it.visible, regexes));
      a.appendChild(kind); a.appendChild(title); a.appendChild(snip);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        it.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        it.el.classList.remove('flash');
        void it.el.offsetWidth;
        it.el.classList.add('flash');
      });
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { run(input.value); }, 120);
  });
  chips.forEach(function (c) {
    c.setAttribute('aria-pressed', 'false');
    c.addEventListener('click', function () {
      input.value = c.getAttribute('aria-pressed') === 'true' ? '' : c.textContent;
      run(input.value);
    });
  });
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      input.focus();
      document.getElementById('search').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // Shareable searches: musabs-portfolio.web.app/?q=RAG
  var initial = new URLSearchParams(location.search).get('q');
  if (initial) {
    input.value = initial;
    run(initial);
    document.getElementById('search').scrollIntoView({ block: 'start' });
  }
})();

// ---- CONTACT FORM (mailto, no backend) ----
document.getElementById('contactForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var fd = new FormData(this);
  var name = fd.get('name');
  var email = fd.get('email');
  var message = fd.get('message');
  var subject = encodeURIComponent('Portfolio Contact from ' + name);
  var body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
  window.location.href = 'mailto:musabjamil3@gmail.com?subject=' + subject + '&body=' + body;
  document.getElementById('formMsg').textContent = 'Opening your email client...';
  document.getElementById('formMsg').className = 'form-msg success';
});

// ---- BACKGROUND RAIN ----
(function () {
  var canvas = document.getElementById('matrix');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ctx = canvas.getContext('2d');
  var chars = '~*.+o:^';
  var colors = ['#7bc89b', '#a8ddb8', '#5db87e', '#b8e6c8', '#9ccfd8'];
  var particles = [];
  var fontSize = 14;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var count = Math.floor(canvas.width / fontSize);
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push({
        x: i * fontSize,
        y: Math.random() * canvas.height,
        speed: 0.5 + Math.random() * 1.5,
        opacity: 0.15 + Math.random() * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = fontSize + 'px monospace';
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillText(chars[Math.floor(Math.random() * chars.length)], p.x, p.y);
      p.y += p.speed;
      if (p.y > canvas.height) {
        p.y = -fontSize;
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();
