const phrases = {
  en:'Listen|Repeat ×3|Guide all|Slow playback|Your turn|Previous sound|Next sound|Stop practice|Practice complete|Couldn’t play this sound. Try again.|Audio sources|These spoken examples include edited sounds. Hear a syllable, then repeat it during the pause.|Tap a petal to hear its Sanskrit sound.',
  es:'Escuchar|Repetir ×3|Guía completa|Reproducción lenta|Tu turno|Sonido anterior|Sonido siguiente|Detener práctica|Práctica terminada|No se pudo reproducir. Vuelve a intentarlo.|Fuentes de audio|Algunos ejemplos están editados. Escucha la sílaba y repítela durante la pausa.|Toca un pétalo para oír su sonido en sánscrito.',
  'zh-Hans':'听发音|重复 ×3|跟读全部|慢速播放|请跟读|上一个音|下一个音|停止练习|练习完成|无法播放，请重试。|音频来源|部分发音经过编辑。先听音节，在停顿时跟读。|轻触花瓣，听梵语发音。',
  hi:'सुनें|दोहराएँ ×3|सभी का अभ्यास|धीमी गति|अब आप बोलें|पिछली ध्वनि|अगली ध्वनि|अभ्यास रोकें|अभ्यास पूरा हुआ|ध्वनि नहीं चल सकी। फिर कोशिश करें।|ऑडियो स्रोत|कुछ ध्वनियाँ संपादित हैं। अक्षर सुनें और विराम में दोहराएँ।|संस्कृत ध्वनि सुनने के लिए पंखुड़ी पर टैप करें।',
  ar:'استمع|كرّر ×3|تدريب كامل|تشغيل بطيء|دورك|الصوت السابق|الصوت التالي|إنهاء التدريب|اكتمل التدريب|تعذّر تشغيل الصوت. حاول مجددًا.|مصادر الصوت|عُدّلت بعض الأمثلة الصوتية. استمع إلى المقطع ثم كرّره أثناء الوقفة.|اضغط على بتلة لسماع صوتها بالسنسكريتية.',
  fr:'Écouter|Répéter ×3|Tout guider|Lecture lente|À vous|Son précédent|Son suivant|Arrêter|Exercice terminé|Lecture impossible. Réessayez.|Sources audio|Certains sons ont été modifiés. Écoutez la syllabe, puis répétez-la pendant la pause.|Touchez un pétale pour entendre son son sanskrit.',
  bn:'শুনুন|বলুন ×3|সবগুলো|ধীরে শুনুন|এবার আপনি বলুন|আগের ধ্বনি|পরের ধ্বনি|চর্চা থামান|চর্চা শেষ|শোনা যাচ্ছে না। আবার চেষ্টা করুন।|অডিওর উৎস|কিছু ধ্বনি সম্পাদিত। অক্ষর শুনে বিরতির সময় বলুন।|সংস্কৃত ধ্বনি শুনতে পাপড়ি স্পর্শ করুন।',
  pt:'Ouvir|Repetir ×3|Guiar tudo|Reprodução lenta|Sua vez|Som anterior|Próximo som|Parar prática|Prática concluída|Não foi possível reproduzir. Tente novamente.|Fontes de áudio|Alguns sons foram editados. Ouça a sílaba e repita durante a pausa.|Toque em uma pétala para ouvir o som em sânscrito.',
  ru:'Слушать|Повтор ×3|Все звуки|Медленно|Ваш черёд|Предыдущий звук|Следующий звук|Остановить|Практика завершена|Не удалось воспроизвести. Повторите попытку.|Источники аудио|Некоторые звуки смонтированы. Послушайте слог и повторите его во время паузы.|Нажмите на лепесток, чтобы услышать звук на санскрите.',
  ur:'سنیں|دہرائیں ×3|تمام آوازیں|آہستہ چلائیں|آپ کی باری|پچھلی آواز|اگلی آواز|مشق روکیں|مشق مکمل|آواز نہیں چل سکی۔ دوبارہ کوشش کریں۔|صوتی ذرائع|کچھ آوازوں میں ترمیم کی گئی ہے۔ پہلے سنیں، پھر وقفے میں دہرائیں۔|سنسکرت کی آواز سننے کے لیے پنکھڑی چھوئیں۔'
};
export function lessonText(lang) {
  const keys = 'listen echo journey speed turn previous next stop complete error credits note tap'.split(' ');
  const words = phrases[lang].split('|');
  return Object.fromEntries(keys.map((key,i)=>[key,words[i]]));
}

const tips = {
  en:'Keep the vowel brief.|Hold the vowel for two beats.|Finish with a soft nasal hum.|Release a gentle puff of air.|Curl the tongue tip slightly back.|Touch the upper teeth with your tongue.|Let a light breath follow the vowel.|Join the sounds in one syllable.',
  es:'Di la vocal brevemente.|Sostén la vocal dos tiempos.|Termina con una resonancia nasal suave.|Suelta un poco de aire.|Curva un poco la punta de la lengua hacia atrás.|Toca los dientes superiores con la lengua.|Deja salir un soplo tras la vocal.|Une los sonidos en una sílaba.',
  'zh-Hans':'元音要短促。|元音保持两拍。|以轻柔的鼻音收尾。|轻轻送出一口气。|舌尖略向后卷。|舌尖轻触上齿。|元音后轻轻呼气。|将声音连成一个音节。',
  hi:'स्वर छोटा रखें।|स्वर दो मात्राओं तक खींचें।|अंत में हल्की नासिक्य गूँज रखें।|हल्की हवा छोड़ें।|जीभ की नोक थोड़ी पीछे मोड़ें।|जीभ से ऊपर के दाँत छुएँ।|स्वर के बाद हल्की साँस छोड़ें।|ध्वनियों को एक अक्षर में जोड़ें।',
  ar:'اجعل الحركة قصيرة.|مُدّ الصوت حركتين.|اختم بغنة خفيفة.|أطلق نفخة هواء خفيفة.|اثنِ طرف اللسان قليلًا للخلف.|المس الأسنان العليا باللسان.|أخرج نفسًا خفيفًا بعد الحركة.|اجمع الأصوات في مقطع واحد.',
  fr:'Gardez la voyelle brève.|Tenez la voyelle deux temps.|Terminez par une légère résonance nasale.|Laissez sortir un léger souffle.|Recourbez légèrement la pointe de la langue.|Touchez les dents du haut avec la langue.|Expirez doucement après la voyelle.|Liez les sons en une syllabe.',
  bn:'স্বর সংক্ষিপ্ত রাখুন।|স্বর দুই মাত্রা ধরে রাখুন।|শেষে হালকা নাসিক্য গুঞ্জন রাখুন।|হালকা বাতাস ছাড়ুন।|জিভের ডগা একটু পিছনে বাঁকান।|জিভ দিয়ে উপরের দাঁত ছুঁয়ে দিন।|স্বরের পরে হালকা শ্বাস ছাড়ুন।|ধ্বনিগুলো এক অক্ষরে বলুন।',
  pt:'Mantenha a vogal breve.|Sustente a vogal por dois tempos.|Termine com um som nasal suave.|Solte um pouco de ar.|Curve a ponta da língua levemente para trás.|Toque os dentes superiores com a língua.|Solte o ar suavemente após a vogal.|Una os sons numa sílaba.',
  ru:'Произнесите гласный кратко.|Тяните гласный два счёта.|Завершите лёгким носовым звуком.|Выпустите немного воздуха.|Слегка загните кончик языка назад.|Коснитесь языком верхних зубов.|После гласного слегка выдохните.|Соедините звуки в один слог.',
  ur:'مصوتہ مختصر رکھیں۔|مصوتہ دو ماتراؤں تک کھینچیں۔|آخر میں ہلکی ناک کی گونج رکھیں۔|ہلکی سی ہوا چھوڑیں۔|زبان کی نوک ذرا پیچھے موڑیں۔|زبان اوپر کے دانتوں سے لگائیں۔|مصوتے کے بعد ہلکی سانس چھوڑیں۔|آوازوں کو ایک ہجے میں ملائیں۔'
};
export function tip(lang,roman) {
  const cues = tips[lang].split('|');
  if (roman === 'aḥ') return cues[6];
  if (/^[kgcjṭḍtdpb]h/.test(roman)) return cues[3];
  if (/^[ṭḍṇṣ]/.test(roman)) return cues[4];
  if (/^[tdn]/.test(roman)) return cues[5];
  if (/^(ai|au|kṣ)/.test(roman)) return cues[7];
  if (/^[āīūṝḹeo]/.test(roman)) return cues[1];
  return roman.endsWith('ṃ') ? cues[2] : cues[0];
}
