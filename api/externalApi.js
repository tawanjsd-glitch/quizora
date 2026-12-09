// การเชื่อมต่อ API ภายนอกด้วย axios (ตามแบบ Week 7-8)
import axios from 'axios';

// รหัสพิเศษแบบตั้งชื่อที่พบบ่อยจากเว็บ (ตัวอักษรยุโรป + เครื่องหมายทั่วไป)
const NAMED_ENTITIES = {
  quot: '"', amp: '&', apos: "'", lt: '<', gt: '>', nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', shy: '',
  Agrave: 'À', Aacute: 'Á', Acirc: 'Â', Atilde: 'Ã', Auml: 'Ä', Aring: 'Å', AElig: 'Æ', Ccedil: 'Ç',
  Egrave: 'È', Eacute: 'É', Ecirc: 'Ê', Euml: 'Ë', Igrave: 'Ì', Iacute: 'Í', Icirc: 'Î', Iuml: 'Ï',
  ETH: 'Ð', Ntilde: 'Ñ', Ograve: 'Ò', Oacute: 'Ó', Ocirc: 'Ô', Otilde: 'Õ', Ouml: 'Ö', Oslash: 'Ø',
  Ugrave: 'Ù', Uacute: 'Ú', Ucirc: 'Û', Uuml: 'Ü', Yacute: 'Ý', THORN: 'Þ', szlig: 'ß',
  agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', auml: 'ä', aring: 'å', aelig: 'æ', ccedil: 'ç',
  egrave: 'è', eacute: 'é', ecirc: 'ê', euml: 'ë', igrave: 'ì', iacute: 'í', icirc: 'î', iuml: 'ï',
  eth: 'ð', ntilde: 'ñ', ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ouml: 'ö', oslash: 'ø',
  ugrave: 'ù', uacute: 'ú', ucirc: 'û', uuml: 'ü', yacute: 'ý', thorn: 'þ', yuml: 'ÿ',
};

// แปลรหัสพิเศษจากเว็บ เช่น &quot; &#039; &Aring; ให้เป็นตัวอักษรปกติ
const decodeHtml = (text) =>
  String(text).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const code = entity[1] === 'x' || entity[1] === 'X' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCharCode(code);
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, entity) ? NAMED_ENTITIES[entity] : match;
  });

// สลับลำดับสมาชิกใน array แบบสุ่ม (Fisher-Yates)
const shuffle = (items) => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

// ---------- คำคมสุ่มจาก DummyJSON (เขียนแบบ .then / .catch ตาม Week 7) ----------
// ได้ผลลัพธ์เป็น { id, quote, author } หรือ null ถ้าเชื่อมต่อไม่ได้
export const getRandomQuote = () =>
  axios
    .get('https://dummyjson.com/quotes/random', { timeout: 10000 })
    .then((response) => ({
      id: response.data.id,
      quote: response.data.quote,
      author: response.data.author,
    }))
    .catch((error) => {
      console.error('Error:', error.message);
      return null;
    });

// ---------- นำเข้าคำถาม 5 ข้อจาก Open Trivia DB (เขียนแบบ async/await + try/catch ตาม Week 8) ----------
// คืน array ของคำถามที่มีรูปแบบเดียวกับตาราง questions ทันที
export const getTriviaQuestions = async (amount = 5) => {
  let data;
  try {
    const response = await axios.get('https://opentdb.com/api.php', {
      params: { amount, type: 'multiple' },
      timeout: 15000,
    });
    data = response.data;
  } catch (error) {
    console.error('Error:', error.message);
    throw new Error('เชื่อมต่อ Open Trivia DB ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
  }
  if (data.response_code !== 0 || !data.results || data.results.length === 0) {
    throw new Error('API ส่งคำถามกลับมาไม่ได้ กรุณาลองใหม่อีกครั้ง');
  }
  // map: แปลงข้อมูลจาก API เป็นคำถามของ Quizora (ตัวเลือก A-D + เฉลย)
  return data.results.map((item) => {
    const choices = shuffle([item.correct_answer, ...item.incorrect_answers]); // Spread
    const correctIndex = choices.indexOf(item.correct_answer);
    return {
      question_text: decodeHtml(item.question),
      choice_a: decodeHtml(choices[0]),
      choice_b: decodeHtml(choices[1]),
      choice_c: decodeHtml(choices[2]),
      choice_d: decodeHtml(choices[3]),
      correct_answer: 'ABCD'[correctIndex],
    };
  });
};
