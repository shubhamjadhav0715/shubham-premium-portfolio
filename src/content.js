export const site = 'https://shubham-premium-portfolio.vercel.app';
export const github = 'https://github.com/shubhamjadhav0715';
export const linkedin = 'https://www.linkedin.com/in/shubhamjadhav7066149532';
export const email = 'shubhamjadhav0715@gmail.com';
export const personalWhatsApp = 'https://wa.me/917066149532';
export const businessWhatsApp = 'https://wa.me/917744040512';
export const businessMessage = [
  'Hi Shubham, I have a business enquiry and would like to discuss a potential project with you.',
  'नमस्कार शुभम, मला एका प्रकल्पाबद्दल तुमच्याशी व्यावसायिक चर्चा करायची आहे.',
  'नमस्ते शुभम, मैं एक प्रोजेक्ट के बारे में आपसे व्यावसायिक चर्चा करना चाहता हूँ।',
];
export const languages = { en: 'English', mr: 'मराठी', hi: 'हिन्दी' };
export const locale = { en: 'en-IN', mr: 'mr-IN', hi: 'hi-IN' };
export const words = (language, value) => Array.isArray(value) ? value[{ en: 0, mr: 1, hi: 2 }[language]] : value;
export const skills = {
  Frontend: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Three.js'],
  Backend: ['Node.js', 'Express.js', 'Python', 'REST APIs', 'JWT Authentication'],
  Database: ['MongoDB', 'SQL'],
  Tools: ['Git', 'GitHub', 'Vercel'],
};
export const summary = [
  'I’m a Pune-based software developer with a BCA from Savitribai Phule Pune University. I build responsive interfaces and full-stack applications, and I’m interested in interactive 3D web experiences. I value clear interfaces, maintainable code, and testing against real user needs.',
  'मी पुण्यातील सॉफ्टवेअर डेव्हलपर असून सावित्रीबाई फुले पुणे विद्यापीठातून BCA पूर्ण केले आहे. मी प्रतिसादक्षम इंटरफेस आणि फुल-स्टॅक अॅप्लिकेशन्स तयार करतो. इंटरॅक्टिव्ह 3D वेब अनुभवांमध्ये माझी रुची आहे. स्पष्ट इंटरफेस, सांभाळण्यास सोपा कोड आणि वापरकर्त्यांच्या गरजांनुसार चाचणी यांना मी महत्त्व देतो.',
  'मैं पुणे में सॉफ्टवेयर डेवलपर हूँ और सावित्रीबाई फुले पुणे विश्वविद्यालय से BCA पूरा किया है। मैं रिस्पॉन्सिव इंटरफ़ेस और फुल-स्टैक ऐप बनाता हूँ। इंटरैक्टिव 3D वेब अनुभवों में मेरी रुचि है। स्पष्ट इंटरफ़ेस, आसानी से संभाला जा सकने वाला कोड और वास्तविक उपयोगकर्ता ज़रूरतों के आधार पर परीक्षण मेरी प्राथमिकताएँ हैं।',
];
export const objective = [
  'Open to software engineering roles, freelance projects, and business enquiries.',
  'सॉफ्टवेअर इंजिनिअरिंगच्या नोकऱ्या, फ्रीलान्स प्रकल्प आणि व्यावसायिक चौकशींसाठी उपलब्ध.',
  'सॉफ्टवेयर इंजीनियरिंग की नौकरियों, फ्रीलांस प्रोजेक्ट और व्यावसायिक पूछताछ के लिए उपलब्ध।',
];
export const education = [
  { degree: ['Bachelor of Computer Applications', 'बॅचलर ऑफ कॉम्प्युटर अॅप्लिकेशन्स', 'बैचलर ऑफ कंप्यूटर एप्लिकेशन्स'], detail: ['Savitribai Phule Pune University', 'सावित्रीबाई फुले पुणे विद्यापीठ', 'सावित्रीबाई फुले पुणे विश्वविद्यालय'] },
  { degree: ['12th Standard', 'बारावी', 'कक्षा 12'], detail: '71%' },
  { degree: ['10th Standard', 'दहावी', 'कक्षा 10'], detail: '82%' },
];
export const categories = {
  job: ['Job Opportunity', 'नोकरीची संधी', 'नौकरी का अवसर'],
  freelance: ['Freelance Project', 'फ्रीलान्स प्रकल्प', 'फ्रीलांस प्रोजेक्ट'],
  business: ['Business Enquiry', 'व्यावसायिक चौकशी', 'व्यावसायिक पूछताछ'],
  collaboration: ['Collaboration', 'सहकार्य', 'सहयोग'],
  general: ['General Enquiry', 'सामान्य चौकशी', 'सामान्य पूछताछ'],
};
export const services = [
  {
    id: 'website', icon: 'home', title: ['Website Development', 'वेबसाइट विकास', 'वेबसाइट डेवलपमेंट'],
    description: ['Responsive portfolio and information websites, scoped to the content and audience.', 'मजकूर आणि प्रेक्षकांनुसार प्रतिसादक्षम पोर्टफोलिओ आणि माहितीपर वेबसाइट्स.', 'सामग्री और दर्शकों के अनुसार रिस्पॉन्सिव पोर्टफोलियो और जानकारी वाली वेबसाइटें।'],
    deliverables: ['Responsive pages · accessible navigation · contact integration', 'प्रतिसादक्षम पृष्ठे · सुलभ नेव्हिगेशन · संपर्क फॉर्म', 'रिस्पॉन्सिव पेज · सुलभ नेविगेशन · संपर्क फ़ॉर्म'],
  },
  {
    id: 'full-stack', icon: 'stack', title: ['Full-Stack Development', 'फुल-स्टॅक विकास', 'फुल-स्टैक डेवलपमेंट'],
    description: ['Web applications that bring together a responsive frontend, APIs, and persistent data.', 'प्रतिसादक्षम फ्रंटएंड, API आणि डेटाबेस एकत्र आणणारे वेब अॅप्स.', 'रिस्पॉन्सिव फ्रंटएंड, API और डेटाबेस को साथ लाने वाले वेब ऐप।'],
    deliverables: ['Interface · API endpoints · data model', 'इंटरफेस · API एंडपॉइंट्स · डेटा मॉडेल', 'इंटरफ़ेस · API एंडपॉइंट · डेटा मॉडल'],
  },
  {
    id: '3d-web', icon: 'cube', title: ['3D Web Experiences', '3D वेब अनुभव', '3D वेब अनुभव'],
    description: ['Interactive 3D elements and lightweight motion for the web, with mobile and reduced-motion alternatives.', 'मोबाईल आणि कमी हालचालीचे पर्याय असलेले इंटरॅक्टिव्ह 3D घटक आणि हलके अॅनिमेशन.', 'मोबाइल और कम गति वाले विकल्पों के साथ इंटरैक्टिव 3D तत्व और हल्का एनीमेशन।'],
    deliverables: ['Interactive scene · touch controls · reduced-motion fallback', 'इंटरॅक्टिव्ह दृश्य · टच नियंत्रण · कमी हालचालीचा पर्याय', 'इंटरैक्टिव दृश्य · टच कंट्रोल · कम गति का विकल्प'],
  },
  {
    id: 'custom-apps', icon: 'skills', title: ['Custom Web Applications', 'सानुकूल वेब अॅप्लिकेशन्स', 'कस्टम वेब ऐप'],
    description: ['Purpose-built dashboards, portals, and workflows based on clearly defined user roles and requirements.', 'स्पष्ट वापरकर्ता भूमिका आणि गरजांवर आधारित डॅशबोर्ड, पोर्टल आणि कार्यप्रवाह.', 'स्पष्ट उपयोगकर्ता भूमिकाओं और ज़रूरतों पर आधारित डैशबोर्ड, पोर्टल और वर्कफ़्लो।'],
    deliverables: ['Requirements · application flows · testing', 'आवश्यकता · अॅपचा प्रवाह · चाचणी', 'आवश्यकताएँ · ऐप का प्रवाह · परीक्षण'],
  },
];
export const projects = [
  {
    id: 'codeshare', name: 'CodeShare', repo: 'CodeShare', group: 'full',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Monaco Editor', 'JWT'],
    description: ['A collaborative code editor with live editing, project management, and chat.', 'थेट कोड संपादन, प्रकल्प व्यवस्थापन आणि चॅटसह सहयोगी कोड एडिटर.', 'लाइव कोड संपादन, प्रोजेक्ट प्रबंधन और चैट वाला सहयोगी कोड एडिटर।'],
    problem: ['Developers need a shared workspace for editing code and communicating in the same project.', 'डेव्हलपर्सना एकाच प्रकल्पात कोड संपादित करण्यासाठी आणि संवादासाठी सामायिक कार्यक्षेत्र आवश्यक असते.', 'डेवलपरों को एक ही प्रोजेक्ट में कोड संपादित करने और संवाद के लिए साझा वर्कस्पेस चाहिए।'],
    approach: ['The React and Monaco client connects to Express and Socket.IO. MongoDB stores project data, while JWT handles authentication.', 'React आणि Monaco क्लायंट Express व Socket.IO शी जोडला जातो. MongoDB प्रकल्प डेटा साठवतो आणि JWT प्रमाणीकरण हाताळते.', 'React और Monaco क्लाइंट Express व Socket.IO से जुड़ता है। MongoDB प्रोजेक्ट डेटा रखता है और JWT प्रमाणीकरण संभालता है।'],
    features: ['Live editing, file tree, project invitations, user profiles, and project chat.', 'थेट संपादन, फाइल ट्री, प्रकल्प आमंत्रणे, वापरकर्ता प्रोफाइल आणि चॅट.', 'लाइव संपादन, फ़ाइल ट्री, प्रोजेक्ट निमंत्रण, उपयोगकर्ता प्रोफ़ाइल और चैट।'],
    challenge: ['The project separates live collaboration events from persisted project state using Socket.IO and MongoDB.', 'Socket.IO आणि MongoDB वापरून थेट सहयोगाच्या घटना आणि साठवलेला प्रकल्प डेटा स्वतंत्र ठेवला आहे.', 'Socket.IO और MongoDB से लाइव सहयोग की घटनाएँ और सहेजा गया प्रोजेक्ट डेटा अलग रखा गया है।'],
  },
  {
    id: 'scholarship', image: '/projects/scholarship.webp', name: 'Scholarship Portal', repo: 'SCOLORSHIP-APPLICATION-WEBSITE-', group: 'web',
    stack: ['HTML', 'CSS', 'JavaScript'],
    description: ['A browser-based scholarship application prototype with a landing page and an applicant registration form.', 'मुख्यपृष्ठ आणि अर्जदार नोंदणी फॉर्म असलेला शिष्यवृत्ती अर्जाचा ब्राउझर प्रोटोटाइप.', 'लैंडिंग पेज और आवेदक पंजीकरण फ़ॉर्म वाला छात्रवृत्ति आवेदन प्रोटोटाइप।'],
    problem: ['Applicants need a guided way to register and complete a scholarship application.', 'अर्जदारांना नोंदणी आणि शिष्यवृत्ती अर्ज पूर्ण करण्यासाठी मार्गदर्शित प्रक्रिया आवश्यक आहे.', 'आवेदकों को पंजीकरण और छात्रवृत्ति आवेदन पूरा करने के लिए चरणबद्ध प्रक्रिया चाहिए।'],
    approach: ['The public repository contains static HTML pages and a client-side registration flow. Its landing page links to login, but the referenced login page and backend are absent from the repository.', 'सार्वजनिक रिपॉझिटरीत स्थिर HTML पृष्ठे आणि ब्राउझरवरील नोंदणी आहे. लॉगिनचा दुवा आहे, पण संबंधित पृष्ठ व बॅकएंड उपलब्ध नाहीत.', 'सार्वजनिक रिपॉज़िटरी में स्थिर HTML पेज और ब्राउज़र पंजीकरण है। लॉगिन लिंक है, लेकिन उससे जुड़ा पेज और बैकएंड उपलब्ध नहीं हैं।'],
    features: ['Landing page, applicant registration form, and structured fields.', 'मुख्यपृष्ठ, अर्जदार नोंदणी फॉर्म आणि संरचित फील्ड्स.', 'लैंडिंग पेज, आवेदक पंजीकरण फ़ॉर्म और संरचित फ़ील्ड।'],
  },
  {
    id: 'athleteiq', image: '/projects/athleteiq.webp', name: 'AthleteIQ', repo: 'athleteiq', group: 'full',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Recharts', 'JWT'],
    description: ['A coaching platform for managing training plans and tracking athlete performance.', 'प्रशिक्षण योजना व्यवस्थापित करण्यासाठी आणि खेळाडूंची कामगिरी पाहण्यासाठी कोचिंग प्लॅटफॉर्म.', 'प्रशिक्षण योजनाओं और खिलाड़ियों की प्रगति के लिए कोचिंग प्लेटफ़ॉर्म।'],
    problem: ['Coaches and athletes need a shared view of training plans, workout logs, and progress.', 'प्रशिक्षक आणि खेळाडूंना प्रशिक्षण योजना, व्यायाम नोंदी आणि प्रगती एकत्र पाहता यावी लागते.', 'प्रशिक्षकों और खिलाड़ियों को प्रशिक्षण योजनाएँ, वर्कआउट लॉग और प्रगति साथ देखने की ज़रूरत है।'],
    approach: ['A React client and Express API connect to MongoDB. The documented roles cover administrators, coaches, and athletes.', 'React क्लायंट आणि Express API MongoDB शी जोडलेले आहेत. प्रशासक, प्रशिक्षक आणि खेळाडू अशा भूमिका आहेत.', 'React क्लाइंट और Express API MongoDB से जुड़े हैं। दस्तावेज़ में प्रशासक, प्रशिक्षक और खिलाड़ी की भूमिकाएँ हैं।'],
    features: ['Training plans, workout logs, progress charts, and role-based views.', 'प्रशिक्षण योजना, व्यायाम नोंदी, प्रगतीचे चार्ट आणि भूमिकेनुसार दृश्ये.', 'प्रशिक्षण योजनाएँ, वर्कआउट लॉग, प्रगति चार्ट और भूमिका आधारित दृश्य।'],
    challenge: ['Role-based access keeps coaching and athlete workflows distinct within one application.', 'भूमिकेनुसार प्रवेशामुळे एकाच अॅपमध्ये प्रशिक्षक आणि खेळाडूंच्या प्रक्रिया स्वतंत्र राहतात.', 'भूमिका आधारित पहुँच एक ही ऐप में प्रशिक्षक और खिलाड़ी के वर्कफ़्लो अलग रखती है।'],
  },
];
export const sections = [
  ['about', 'About'], ['skills', 'Skills'], ['services', 'Services'], ['projects', 'Projects'],
  ['education', 'Education'], ['github', 'GitHub'], ['contact', 'Contact'],
];
export const titles = [
  'Shubham Jadhav | Software Engineer & Full-Stack Developer, Pune',
  'शुभम जाधव | सॉफ्टवेअर इंजिनिअर आणि फुल-स्टॅक डेव्हलपर, पुणे',
  'शुभम जाधव | सॉफ्टवेयर इंजीनियर और फुल-स्टैक डेवलपर, पुणे',
];
export const descriptions = [
  'Shubham Jadhav’s software developer portfolio in Pune. Explore full-stack projects, technical skills, education, résumé and contact details.',
  'पुण्यातील सॉफ्टवेअर डेव्हलपर शुभम जाधव यांचा पोर्टफोलिओ. फुल-स्टॅक प्रकल्प, कौशल्ये, शिक्षण, रेझ्युमे आणि संपर्क पाहा.',
  'पुणे के सॉफ्टवेयर डेवलपर शुभम जाधव का पोर्टफोलियो। फुल-स्टैक प्रोजेक्ट, कौशल, शिक्षा, रिज़्यूमे और संपर्क देखें।',
];
export function localizedPath(language, resume = false) {
  return (language === 'en' ? '/' : '/' + language + '/') + (resume ? 'resume/' : '');
}
