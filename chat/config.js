/* Settings you may change. Everything else can stay untouched. */
window.AskRB = window.AskRB || {};

AskRB.config = {
  isLocal: ['localhost', '127.0.0.1', ''].includes(location.hostname),
  LOCAL_API: 'http://127.0.0.1:8000/chat',
  LIVE_API: 'https://rajesh-portfolio-ai.onrender.com/chat',
  title: "NEURON",
  subtitle: 'Online · ask about Rajesh or tech',
  welcome: "Hi, I'm NEURON 👋",
  intro: "I'm Rajesh's AI assistant. Ask me about his skills, projects and experience, or anything in tech.",
  groupLabels: { me: 'About Rajesh', web: 'Ask me anything' },
  suggestions: [
    { kind: 'me',  icon: '⚡', label: 'His skills',      q: 'What are Rajesh’s skills?' },
    { kind: 'me',  icon: '🚀', label: 'His projects',    q: 'Tell me about his projects' },
    { kind: 'me',  icon: '🎓', label: 'Education',       q: 'Where does he study?' },
    { kind: 'me',  icon: '💼', label: 'Internship',      q: 'What was his internship?' },
    { kind: 'web', icon: '🧠', label: 'What is RAG?',    q: 'What is RAG?' },
    { kind: 'web', icon: '📰', label: 'Latest AI news',  q: 'What is the latest news in AI?' },
    { kind: 'web', icon: '⚖️', label: 'LightGBM vs XGBoost', q: 'What is the difference between LightGBM and XGBoost?' },
    { kind: 'web', icon: '🧠', label: 'Understand CNN', q: 'What is a Convolutional Neural Network (CNN), how does it work, and what are its real-world applications?' }
  ],
  maxLength: 500,
  slowAfterMs: 6000,     // show the "server is waking up" note
  timeoutMs: 90000       // give up after this long
};

AskRB.config.API_URL = AskRB.config.isLocal ? AskRB.config.LOCAL_API : AskRB.config.LIVE_API;