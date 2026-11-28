import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { homeworkApi } from '../../services/homeworkApi.js';

export function TeacherVoiceAssistant({ studentId, studentName, summary, onClose }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [answerLanguage, setAnswerLanguage] = useState('en-IN');
  const [language, setLanguage] = useState('ta-IN');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const restartRef = useRef(null);
  const manualRef = useRef('');
  const finalRef = useRef('');
  const interimRef = useRef('');

  const compose = useCallback(() => [manualRef.current, finalRef.current, interimRef.current].map(value => value.trim()).filter(Boolean).join(' '), []);
  const stopListening = useCallback(() => {
    listeningRef.current = false;
    setListening(false);
    if (restartRef.current) { clearTimeout(restartRef.current); restartRef.current = null; }
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.abort();
  }, []);
  const startListening = useCallback(() => {
    if (!listeningRef.current || recognitionRef.current) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => { setError(''); setListening(true); };
    recognition.onresult = event => {
      let interim = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const text = event.results[index][0]?.transcript || '';
        if (event.results[index].isFinal) finalRef.current = `${finalRef.current} ${text}`.trim();
        else interim += ` ${text}`;
      }
      interimRef.current = interim.trim();
      setQuestion(compose());
    };
    recognition.onerror = event => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') { setError('Microphone permission was not granted.'); stopListening(); }
      else if (event.error === 'audio-capture') setError('No microphone was found. Check your microphone and try again.');
      else if (!['aborted', 'no-speech'].includes(event.error)) setError('Voice input was interrupted. Listening will continue.');
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      if (interimRef.current) finalRef.current = `${finalRef.current} ${interimRef.current}`.trim();
      interimRef.current = '';
      setQuestion(compose());
      if (listeningRef.current && !restartRef.current) restartRef.current = setTimeout(() => { restartRef.current = null; startListening(); }, 150);
    };
    recognitionRef.current = recognition;
    try { recognition.start(); } catch { recognitionRef.current = null; }
  }, [compose, language, stopListening]);

  useEffect(() => () => stopListening(), [stopListening]);
  function toggleListening() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return setError('Voice input is not supported in this browser. You can type your question instead.');
    if (listeningRef.current) return stopListening();
    manualRef.current = question;
    finalRef.current = '';
    interimRef.current = '';
    listeningRef.current = true;
    setError('');
    startListening();
  }
  function updateQuestion(value) {
    manualRef.current = value;
    finalRef.current = '';
    interimRef.current = '';
    setQuestion(value);
  }
  const languageFromText = text => /[\u0B80-\u0BFF]/.test(text) ? 'ta-IN' : 'en-IN';
  const speakText = (text, lang) => {
    if (!window.speechSynthesis || !text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find(voice => voice.lang?.toLowerCase() === lang.toLowerCase())
      || voices.find(voice => voice.lang?.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    window.speechSynthesis.speak(utterance);
  };
  async function ask() {
    const submittedQuestion = compose().trim();
    if (!submittedQuestion || busy) return;
    stopListening();
    setBusy(true); setError(''); setAnswer(''); window.speechSynthesis?.cancel();
    try {
      const result = await homeworkApi.askAssistant(submittedQuestion, studentId);
      setAnswer(result.answer);
      const responseLanguage = result.language || languageFromText(result.answer);
      setAnswerLanguage(responseLanguage);
      speakText(result.answer, responseLanguage);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  const speakAgain = () => speakText(answer, answerLanguage);
  return <div className="teacher-assistant-modal" role="dialog" aria-modal="true" aria-labelledby="teacher-assistant-title"><button className="teacher-assistant-modal__backdrop" type="button" aria-label="Close AI assistant" onClick={onClose} /><section className="panel teacher-assistant teacher-assistant--contextual">
    <div className="section-heading"><div><span className="teacher-assistant__eyebrow">Student context · {studentName}</span><h2 id="teacher-assistant-title">Smart School AI</h2><p className="teacher-section-intro">Ask about submissions, pending homework, dates, or Parent feedback.</p></div><div className="teacher-assistant__heading-actions"><span className="teacher-assistant__badge">Gemini</span><button className="icon-button" type="button" aria-label="Close AI assistant" onClick={onClose}><Icon name="close" size={18} /></button></div></div>
    {summary && <div className="teacher-assistant__context-summary"><span><strong>{summary.submitted}</strong> submitted</span><span><strong>{summary.pending}</strong> pending</span><span><strong>{summary.parentReviewed}</strong> Parent reviewed</span></div>}
    <div className="teacher-assistant__controls"><select aria-label="Voice language" value={language} onChange={event => setLanguage(event.target.value)}><option value="ta-IN">Tamil</option><option value="en-IN">English</option></select><textarea value={question} onChange={event => updateQuestion(event.target.value)} placeholder="e.g. How many homeworks has this Student completed?" rows="2" aria-label={`Question about ${studentName}`} /><div className="teacher-assistant__voice-control"><button className={`button teacher-assistant__mic ${listening ? 'is-listening' : ''}`} type="button" onClick={toggleListening} aria-pressed={listening}><Icon name="mic" size={18} />{listening ? 'Stop' : 'Speak'}</button><span className={`teacher-assistant__status ${listening ? 'is-listening' : ''}`}><i />{listening ? 'Listening continuously' : 'Ready for voice input'}</span></div><Button onClick={ask} busy={busy} disabled={!question.trim()}>Ask</Button></div>
    {busy && <p className="teacher-assistant__thinking" role="status"><span className="spinner spinner--small" /> Gemini is preparing a concise summary…</p>}
    {error && <p className="teacher-assistant__error" role="alert">{error}</p>}
    {answer && <div className="teacher-assistant__answer"><div><strong>Assistant response</strong><p>{answer}</p></div><div className="teacher-assistant__playback"><button className="text-button" type="button" onClick={speakAgain}><Icon name="volume" size={15} />Read again</button><button className="text-button" type="button" onClick={() => window.speechSynthesis?.cancel()}><Icon name="stop" size={15} />Stop</button></div></div>}
  </section></div>;
}
