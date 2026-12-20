/* Settings you may change. Everything else can stay untouched. */
window.AskRB = window.AskRB || {};

AskRB.config = {
  isLocal: ['localhost', '127.0.0.1', ''].includes(location.hostname),
  LOCAL_API: 'http://127.0.0.1:8000/chat',
  LIVE_API: 'https://rajesh-portfolio-ai.onrender.com/chat',   // put your link after deploying
  title: "Ask Rajesh's AI",
  subtitle: 'Answers from his portfolio and projects',
  welcome: "Hi, I'm Rajesh's assistant",
  intro: "Ask me about his skills, projects, education or internship. I answer from his portfolio.",
  suggestions: [
    { icon: '⚡', title: 'Skills',     q: 'What are Rajesh’s skills?' },
    { icon: '🚀', title: 'Projects',   q: 'Tell me about his projects' },
    { icon: '🎓', title: 'Education',  q: 'Where does he study?' },
    { icon: '💼', title: 'Internship', q: 'What was his internship?' }
  ],
  maxLength: 500,
  slowAfterMs: 8000,     // show the "server is waking up" note
  timeoutMs: 70000       // give up after this long
};

AskRB.config.API_URL = AskRB.config.isLocal ? AskRB.config.LOCAL_API : AskRB.config.LIVE_API;