window.CATS_GR={nov:['روايات وقصص'],rel:['كتب دينية'],self:['تطوير الذات'],know:['معرفة وعلوم'],lit:['أدب وسير'],edu:['تعليم وأطفال'],other:['أخرى']};
window.CATS_DEF=('crime|بوليسية|nov;thriller|تشويق وإثارة|nov;mystery|غموض|nov;horror|رعب|nov;dark|دارك|nov;sad|حزينة|nov;romance|رومانسية|nov;fantasy|فانتازيا|nov;scifi|خيال علمي|nov;dystopia|ديستوبيا|nov;history|تاريخية|nov;social|اجتماعية|nov;adventure|مغامرات|nov;drama|دراما|nov;comedy|كوميديا|nov;war|حرب|nov;supernatural|خوارق|nov;classic|كلاسيكيات|nov;shorts|قصص قصيرة|nov;'+
'religion|دينية عامة|rel;fiqh|فقه|rel;seerah|سيرة نبوية|rel;tafsir|تفسير وعلوم القرآن|rel;hadith|حديث|rel;aqeedah|عقيدة|rel;tazkiya|رقائق وتزكية|rel;'+
'selfhelp|تنمية بشرية|self;psych|علم نفس|self;family|علاقات وأسرة|self;business|أعمال ونجاح|self;'+
'philo|فلسفة|know;histnf|تاريخ وحضارات|know;politics|سياسة واجتماع|know;science|علوم|know;health|صحة|know;tech|تقنية وبرمجة|know;economy|اقتصاد ومال|know;languages|لغات|know;'+
'poetry|شعر|lit;essays|مقالات ونصوص|lit;bio|سير وتراجم|lit;memoir|مذكرات ويوميات|lit;theatre|مسرح|lit;'+
'study|علمية ودراسية|edu;kids|كتب الأطفال|edu').split(';').map(s=>{const[a,b,d]=s.split('|');return{id:a,ar:b,g:d}});
