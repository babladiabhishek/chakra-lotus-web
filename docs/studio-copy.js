// Keep the navigation, studio and library labels together for each locale.
const strings = {
 en: 'Explore|Learn|Meditate|Create|My Practice|Save to My Practice|Remove from My Practice|Rotation|Image size|Saved lotuses|Use the bookmark above to save a lotus here.|Completed sessions|Minutes|Saved in this browser|Available until you close this page|Earth|Water|Fire|Air|Space|Mind|Silence',
 es: 'Explorar|Aprender|Meditar|Crear|Mi práctica|Guardar en Mi práctica|Quitar de Mi práctica|Rotación|Tamaño|Lotos guardados|Usa el marcador de arriba para guardar un loto aquí.|Sesiones completadas|Minutos|Guardado en este navegador|Disponible hasta cerrar la página|Tierra|Agua|Fuego|Aire|Espacio|Mente|Silencio',
 'zh-Hans': '探索|学习|冥想|创作|我的练习|收藏到我的练习|从我的练习中移除|旋转|图像尺寸|收藏的莲花|点击上方的书签即可收藏莲花。|已完成练习|分钟|保存在此浏览器中|关闭页面后将清除|地|水|火|风|空|意|静默',
 hi: 'खोजें|सीखें|ध्यान|बनाएँ|मेरा अभ्यास|मेरे अभ्यास में सहेजें|मेरे अभ्यास से हटाएँ|घुमाव|चित्र का आकार|सहेजे गए कमल|कमल सहेजने के लिए ऊपर बुकमार्क दबाएँ।|पूरे किए गए सत्र|मिनट|इस ब्राउज़र में सहेजा गया|पेज बंद होने तक उपलब्ध|पृथ्वी|जल|अग्नि|वायु|आकाश|मन|मौन',
 ar: 'استكشف|تعلّم|تأمّل|صمّم|تدريباتي|إضافة إلى تدريباتي|إزالة من تدريباتي|الدوران|حجم الصورة|زهور اللوتس المحفوظة|استخدم العلامة أعلاه لحفظ زهرة اللوتس هنا.|الجلسات المكتملة|الدقائق|محفوظ في هذا المتصفح|متاح حتى إغلاق الصفحة|الأرض|الماء|النار|الهواء|الفضاء|العقل|الصمت',
 fr: 'Explorer|Apprendre|Méditer|Créer|Ma pratique|Ajouter à ma pratique|Retirer de ma pratique|Rotation|Taille|Lotus enregistrés|Utilisez le signet en haut pour enregistrer un lotus ici.|Séances terminées|Minutes|Enregistré dans ce navigateur|Disponible tant que cette page reste ouverte|Terre|Eau|Feu|Air|Espace|Esprit|Silence',
 bn: 'দেখুন|শিখুন|ধ্যান|তৈরি করুন|আমার চর্চা|আমার চর্চায় রাখুন|আমার চর্চা থেকে সরান|ঘূর্ণন|ছবির মাপ|সংরক্ষিত পদ্ম|পদ্ম সংরক্ষণ করতে উপরের বুকমার্ক চাপুন।|সম্পন্ন সেশন|মিনিট|এই ব্রাউজারে সংরক্ষিত|এই পৃষ্ঠা বন্ধ করা পর্যন্ত উপলব্ধ|পৃথিবী|জল|অগ্নি|বায়ু|আকাশ|মন|নীরবতা',
 pt: 'Explorar|Aprender|Meditar|Criar|Minha prática|Salvar em Minha prática|Remover de Minha prática|Rotação|Tamanho|Lótus salvos|Use o marcador acima para salvar um lótus aqui.|Sessões concluídas|Minutos|Salvo neste navegador|Disponível até fechar esta página|Terra|Água|Fogo|Ar|Espaço|Mente|Silêncio',
 ru: 'Обзор|Изучение|Медитация|Создание|Моя практика|Сохранить в моей практике|Удалить из моей практики|Поворот|Размер|Сохранённые лотосы|Нажмите на закладку вверху, чтобы сохранить лотос.|Завершено сеансов|Минуты|Сохранено в этом браузере|Доступно до закрытия страницы|Земля|Вода|Огонь|Воздух|Пространство|Разум|Тишина',
 ur: 'دریافت|سیکھیں|مراقبہ|بنائیں|میری مشق|میری مشق میں محفوظ کریں|میری مشق سے ہٹائیں|گردش|تصویر کا سائز|محفوظ کنول|کنول محفوظ کرنے کے لیے اوپر بک مارک دبائیں۔|مکمل نشستیں|منٹ|اس براؤزر میں محفوظ ہے|صفحہ بند ہونے تک دستیاب|زمین|پانی|آگ|ہوا|خلا|ذہن|خاموشی'
};
const keys = 'explore learn meditate create practice add remove rotation size saved empty sessions minutes local temporary'.split(' ');
export function studioCopy(lang) {
  const values = strings[lang].split('|');
  const text = Object.fromEntries(keys.map((key,i) => [key, values[i]]));
  text.elements = values.slice(keys.length);
  return text;
}

const reflections = [
  'Feel the ground beneath you. Let each breath settle your weight a little deeper.',
  'Notice the rise and fall of your breath. Let it move as freely as water.',
  'Bring your attention to the warmth at your center. Let it spread with each breath.',
  'Rest your attention on your heart. Bring to mind someone you care about.',
  'Relax your jaw and soften your throat. Listen to the quiet between breaths.',
  'Soften your gaze. Notice a thought as it appears, then let it pass.',
  'Let your attention open beyond the edges of the lotus. Rest in the silence.'
];

const localizedReflections = {
 es: 'Siente el suelo bajo tus pies. Deja que tu peso se asiente con cada respiración.|Observa cómo sube y baja tu respiración. Deja que fluya como el agua.|Siente el calor en tu centro. Deja que se extienda con cada respiración.|Lleva la atención al corazón. Piensa en alguien a quien quieras.|Relaja la mandíbula y la garganta. Escucha el silencio entre respiraciones.|Suaviza la mirada. Observa un pensamiento y déjalo pasar.|Amplía tu atención más allá de los bordes del loto. Descansa en el silencio.',
 'zh-Hans': '感受身下的地面。每呼吸一次，让身体更加放松地沉下来。|觉察呼吸的起伏，让它像水一样自然流动。|感受身体中心的温暖，让它随着每一次呼吸慢慢扩散。|将注意力放在心口，想起一位你关心的人。|放松下巴和喉咙，聆听呼吸之间的宁静。|让目光柔和下来。觉察念头的升起，再让它飘过。|将注意力扩展到莲花之外，在寂静中安住。',
 hi: 'अपने नीचे धरती को महसूस करें। हर साँस के साथ शरीर का भार धरती पर छोड़ें।|साँसों का उतार-चढ़ाव महसूस करें। उन्हें पानी की तरह सहज बहने दें।|शरीर के मध्य की गर्माहट पर ध्यान दें। हर साँस के साथ इसे फैलने दें।|हृदय पर ध्यान टिकाएँ। किसी प्रिय व्यक्ति को याद करें।|जबड़े और गले को ढीला छोड़ें। साँसों के बीच की शांति सुनें।|दृष्टि को सहज रखें। कोई विचार आए तो उसे देखें और जाने दें।|अपने ध्यान को कमल की सीमाओं से परे फैलने दें। मौन में ठहरें।',
 ar: 'اشعر بالأرض تحتك. دع وزن جسمك يستقر مع كل نفس.|لاحظ صعود النفس وهبوطه. دعه يتدفق بحرية كالماء.|انتبه إلى الدفء في وسط جسمك. دعه ينتشر مع كل نفس.|وجّه انتباهك إلى قلبك. تذكّر شخصًا عزيزًا عليك.|أرخِ فكك وحلقك. أصغِ إلى السكون بين الأنفاس.|أرخِ نظرك. لاحظ الفكرة حين تظهر ثم دعها تمر.|دع انتباهك يتسع إلى ما وراء حدود اللوتس. استرح في الصمت.',
 fr: 'Sentez le sol sous vous. À chaque respiration, laissez le poids du corps se déposer.|Observez le va-et-vient du souffle. Laissez-le couler librement comme l’eau.|Portez attention à la chaleur au centre du corps. Laissez-la se diffuser à chaque souffle.|Portez votre attention sur le cœur. Pensez à une personne qui vous est chère.|Détendez la mâchoire et la gorge. Écoutez le silence entre deux respirations.|Adoucissez votre regard. Observez une pensée apparaître, puis laissez-la passer.|Élargissez votre attention au-delà des contours du lotus. Reposez-vous dans le silence.',
 bn: 'নীচের মাটি অনুভব করুন। প্রতিটি শ্বাসের সঙ্গে শরীরের ভার মাটির উপর ছেড়ে দিন।|শ্বাসের ওঠানামা লক্ষ করুন। জলের মতো অবাধে বইতে দিন।|শরীরের মাঝের উষ্ণতায় মন দিন। প্রতি শ্বাসে তা ছড়িয়ে পড়তে দিন।|হৃদয়ে মন দিন। প্রিয় কারও কথা ভাবুন।|চোয়াল ও গলা শিথিল করুন। দুই শ্বাসের মাঝের নীরবতা শুনুন।|দৃষ্টি কোমল রাখুন। কোনো ভাবনা এলে লক্ষ করুন, তারপর চলে যেতে দিন।|পদ্মের সীমানা ছাড়িয়ে মনোযোগ প্রসারিত করুন। নীরবতায় বিশ্রাম নিন।',
 pt: 'Sinta o chão sob o corpo. A cada respiração, deixe o peso se acomodar.|Perceba o movimento da respiração. Deixe o ar fluir livremente como água.|Sinta o calor no centro do corpo. Deixe que se espalhe a cada respiração.|Volte a atenção para o coração. Pense em alguém que você ama.|Relaxe a mandíbula e a garganta. Escute o silêncio entre as respirações.|Suavize o olhar. Perceba um pensamento surgir e deixe que passe.|Amplie a atenção para além das bordas do lótus. Descanse no silêncio.',
 ru: 'Почувствуйте опору под собой. С каждым выдохом позволяйте телу расслабиться.|Понаблюдайте за ритмом дыхания. Пусть оно течёт свободно, как вода.|Почувствуйте тепло в центре тела. Пусть оно разливается с каждым вдохом.|Сосредоточьтесь на сердце. Вспомните дорогого вам человека.|Расслабьте челюсть и горло. Прислушайтесь к тишине между вдохами.|Смягчите взгляд. Заметьте, как появляется мысль, и отпустите её.|Пусть внимание выйдет за границы лотоса. Побудьте в тишине.',
 ur: 'اپنے نیچے زمین کو محسوس کریں۔ ہر سانس کے ساتھ جسم کا بوجھ زمین پر چھوڑ دیں۔|سانس کا اتار چڑھاؤ محسوس کریں۔ اسے پانی کی طرح آزادانہ بہنے دیں۔|جسم کے مرکز میں گرمی پر توجہ دیں۔ اسے ہر سانس کے ساتھ پھیلنے دیں۔|اپنے دل پر توجہ دیں۔ کسی عزیز کو یاد کریں۔|جبڑا اور گلا ڈھیلا چھوڑ دیں۔ سانسوں کے درمیان خاموشی سنیں۔|نگاہ نرم رکھیں۔ کسی خیال کو آتے دیکھیں، پھر اسے گزرنے دیں۔|اپنی توجہ کو کنول کے کناروں سے آگے پھیلنے دیں۔ خاموشی میں آرام کریں۔'
};
export function reflection(lang,index) {
  return localizedReflections[lang]?.split('|')[index] ?? reflections[index];
}
