import React, { createContext, useContext, useEffect, useState } from 'react';
import { descriptions, languages, locale, localizedPath, site, titles, words } from './content.js';

const dictionary = {
  Home: ['मुख्यपृष्ठ', 'मुखपृष्ठ'], About: ['माझ्याबद्दल', 'परिचय'], Skills: ['कौशल्ये', 'कौशल'],
  Services: ['सेवा', 'सेवाएँ'], Projects: ['प्रकल्प', 'प्रोजेक्ट'], Education: ['शिक्षण', 'शिक्षा'],
  Contact: ['संपर्क', 'संपर्क'], Resume: ['रेझ्युमे', 'रिज़्यूमे'], Tools: ['साधने', 'टूल्स'],
  Frontend: ['फ्रंटएंड', 'फ्रंटएंड'], Backend: ['बॅकएंड', 'बैकएंड'], Database: ['डेटाबेस', 'डेटाबेस'],
  'Skip to content': ['मुख्य मजकुराकडे जा', 'मुख्य सामग्री पर जाएँ'],
  'Main navigation': ['मुख्य नेव्हिगेशन', 'मुख्य नेविगेशन'],
  'Mobile shortcuts': ['मोबाईल शॉर्टकट', 'मोबाइल शॉर्टकट'],
  'Shubham Jadhav home': ['शुभम जाधव मुख्यपृष्ठ', 'शुभम जाधव मुखपृष्ठ'],
  'Open menu': ['मेनू उघडा', 'मेनू खोलें'], 'Close menu': ['मेनू बंद करा', 'मेनू बंद करें'],
  'Search portfolio': ['पोर्टफोलिओ शोधा', 'पोर्टफोलियो खोजें'],
  'Search sections, projects, and skills': ['विभाग, प्रकल्प आणि कौशल्ये शोधा', 'अनुभाग, प्रोजेक्ट और कौशल खोजें'],
  'No results found.': ['कोणताही निकाल मिळाला नाही.', 'कोई परिणाम नहीं मिला।'],
  Section: ['विभाग', 'अनुभाग'], Project: ['प्रकल्प', 'प्रोजेक्ट'], Skill: ['कौशल्य', 'कौशल'], Service: ['सेवा', 'सेवा'],
  'Toggle theme': ['थीम बदला', 'थीम बदलें'], 'Sound effects': ['ध्वनी परिणाम', 'ध्वनि प्रभाव'],
  'Sound on': ['ध्वनी सुरू', 'ध्वनि चालू'], 'Sound off': ['ध्वनी बंद', 'ध्वनि बंद'],
  Language: ['भाषा', 'भाषा'], Close: ['बंद करा', 'बंद करें'],
  'Available for opportunities': ['नवीन संधींसाठी उपलब्ध', 'नए अवसरों के लिए उपलब्ध'],
  'Shubham': ['शुभम', 'शुभम'], 'Jadhav.': ['जाधव.', 'जाधव.'], 'Shubham Jadhav': ['शुभम जाधव', 'शुभम जाधव'],
  'Portrait of Shubham Jadhav': ['शुभम जाधव यांचे छायाचित्र', 'शुभम जाधव का फ़ोटो'],
  'Software Engineer': ['सॉफ्टवेअर इंजिनिअर', 'सॉफ्टवेयर इंजीनियर'],
  'Full-Stack Developer': ['फुल-स्टॅक डेव्हलपर', 'फुल-स्टैक डेवलपर'],
  'Three.js Developer': ['Three.js डेव्हलपर', 'Three.js डेवलपर'],
  'Creative Developer': ['क्रिएटिव्ह डेव्हलपर', 'क्रिएटिव डेवलपर'],
  'Pune, India': ['पुणे, भारत', 'पुणे, भारत'],
  'BCA graduate building web applications and exploring interactive 3D experiences with Three.js.': ['वेब अॅप्लिकेशन्स तयार करणारा BCA पदवीधर. Three.js वापरून इंटरॅक्टिव्ह 3D अनुभवांवर काम करतो.', 'वेब ऐप बनाने वाला BCA स्नातक। Three.js के साथ इंटरैक्टिव 3D अनुभवों पर काम करता हूँ।'],
  'Explore projects': ['प्रकल्प पाहा', 'प्रोजेक्ट देखें'], 'Get in touch': ['संपर्क करा', 'संपर्क करें'],
  'Download CV': ['CV डाउनलोड', 'CV डाउनलोड'], 'About me': ['माझ्याबद्दल', 'मेरे बारे में'],
  'From idea to web app': ['कल्पनेपासून वेब अॅपपर्यंत', 'विचार से वेब ऐप तक'],
  'Technical skills': ['तांत्रिक कौशल्ये', 'तकनीकी कौशल'],
  'Technology stack': ['तंत्रज्ञान संच', 'टेक्नोलॉजी स्टैक'], 'Selected work': ['निवडक काम', 'चुनिंदा प्रोजेक्ट'],
  'Services for businesses': ['व्यवसायांसाठी सेवा', 'व्यवसाय के लिए सेवाएँ'],
  'Request a quote': ['कोटेशन मागवा', 'कोटेशन माँगें'],
  'Business WhatsApp': ['बिझनेस WhatsApp', 'बिज़नेस WhatsApp'],
  'Personal WhatsApp': ['वैयक्तिक WhatsApp', 'व्यक्तिगत WhatsApp'],
  'Business Enquiries on WhatsApp': ['WhatsApp वर व्यावसायिक चौकशी', 'WhatsApp पर व्यावसायिक पूछताछ'],
  'Let’s Talk Business': ['व्यवसायाबद्दल बोलूया', 'व्यवसाय पर बात करें'],
  'Chat on WhatsApp Business': ['WhatsApp Business वर चॅट करा', 'WhatsApp Business पर चैट करें'],
  All: ['सर्व', 'सभी'], 'Full-stack': ['फुल-स्टॅक', 'फुल-स्टैक'], 'Web interfaces': ['वेब इंटरफेस', 'वेब इंटरफ़ेस'],
  'View case study': ['केस स्टडी पाहा', 'केस स्टडी देखें'], 'View source': ['सोर्स कोड पाहा', 'सोर्स कोड देखें'],
  'View live demo': ['लाईव्ह डेमो पाहा', 'लाइव डेमो देखें'], 'Project status': ['प्रकल्पाची स्थिती', 'प्रोजेक्ट की स्थिति'],
  'Source available on GitHub': ['सोर्स कोड GitHub वर उपलब्ध', 'सोर्स कोड GitHub पर उपलब्ध'],
  'Problem and objective': ['समस्या आणि उद्दिष्ट', 'समस्या और उद्देश्य'],
  'Approach and architecture': ['तांत्रिक पद्धत आणि रचना', 'तकनीकी तरीका और आर्किटेक्चर'],
  'Features': ['वैशिष्ट्ये', 'विशेषताएँ'], 'Challenge and solution': ['आव्हान आणि उपाय', 'चुनौती और समाधान'],
  'Project preview': ['प्रकल्पाची झलक', 'प्रोजेक्ट की झलक'],
  'Education & résumé': ['शिक्षण आणि रेझ्युमे', 'शिक्षा और रिज़्यूमे'],
  'View digital résumé': ['डिजिटल रेझ्युमे पाहा', 'डिजिटल रिज़्यूमे देखें'],
  'Download PDF (English)': ['PDF डाउनलोड (इंग्रजी)', 'PDF डाउनलोड (अंग्रेज़ी)'],
  'Print résumé': ['रेझ्युमे प्रिंट करा', 'रिज़्यूमे प्रिंट करें'],
  'Shareable résumé': ['शेअर करता येणारा रेझ्युमे', 'शेयर करने योग्य रिज़्यूमे'],
  'Professional summary': ['व्यावसायिक सारांश', 'पेशेवर सारांश'],
  'Career objectives': ['करिअरची उद्दिष्टे', 'करियर के उद्देश्य'],
  'Live GitHub dashboard': ['लाईव्ह GitHub डॅशबोर्ड', 'लाइव GitHub डैशबोर्ड'],
  Repositories: ['रिपॉझिटरीज', 'रिपॉज़िटरी'], Stars: ['स्टार्स', 'स्टार'], Forks: ['फोर्क्स', 'फ़ोर्क'],
  'Latest repositories': ['अलीकडच्या रिपॉझिटरीज', 'नई रिपॉज़िटरी'], 'Public activity': ['सार्वजनिक हालचाल', 'सार्वजनिक गतिविधि'],
  'Primary languages by repository count': ['रिपॉझिटरीनुसार प्रमुख भाषा', 'रिपॉज़िटरी की संख्या के आधार पर प्रमुख भाषाएँ'],
  'Public activity by day': ['दिवसनिहाय सार्वजनिक हालचाल', 'दिन के हिसाब से सार्वजनिक गतिविधि'],
  'Updated': ['अपडेट', 'अपडेट'], 'View GitHub profile': ['GitHub प्रोफाइल पाहा', 'GitHub प्रोफ़ाइल देखें'],
  'Loading GitHub data…': ['GitHub डेटा लोड होत आहे…', 'GitHub डेटा लोड हो रहा है…'],
  'GitHub data is temporarily unavailable.': ['GitHub डेटा सध्या उपलब्ध नाही.', 'GitHub डेटा अभी उपलब्ध नहीं है।'],
  'No recent public events returned.': ['अलीकडील सार्वजनिक घटना मिळाल्या नाहीत.', 'हाल की कोई सार्वजनिक गतिविधि नहीं मिली।'],
  'Try again': ['पुन्हा प्रयत्न करा', 'फिर कोशिश करें'],
  'Let’s work together': ['एकत्र काम करूया', 'साथ काम करें'],
  'Send a message for job opportunities, freelance projects, or business enquiries.': ['नोकरीच्या संधी, फ्रीलान्स प्रकल्प किंवा व्यावसायिक चौकशीसाठी संदेश पाठवा.', 'नौकरी, फ्रीलांस प्रोजेक्ट या व्यावसायिक पूछताछ के लिए संदेश भेजें।'],
  'Full name': ['पूर्ण नाव', 'पूरा नाम'], Email: ['ईमेल', 'ईमेल'], 'Enquiry category': ['चौकशीचा प्रकार', 'पूछताछ का प्रकार'],
  Subject: ['विषय', 'विषय'], Message: ['संदेश', 'संदेश'], 'Your name': ['तुमचे नाव', 'आपका नाम'],
  'Choose a category': ['प्रकार निवडा', 'प्रकार चुनें'], 'What would you like to discuss?': ['तुम्हाला कशाबद्दल बोलायचे आहे?', 'आप किस बारे में बात करना चाहते हैं?'],
  'Tell me a little about your enquiry.': ['तुमच्या चौकशीबद्दल थोडे सांगा.', 'अपनी पूछताछ के बारे में थोड़ा बताएँ।'],
  'Send message': ['संदेश पाठवा', 'संदेश भेजें'], 'Sending…': ['पाठवत आहे…', 'भेज रहे हैं…'],
  'Message sent.': ['संदेश पाठवला.', 'संदेश भेज दिया गया।'],
  'Check the details in each field and try again.': ['प्रत्येक फील्ड तपासून पुन्हा प्रयत्न करा.', 'हर फ़ील्ड जाँचकर फिर कोशिश करें।'],
  'Too many attempts. Wait a minute and try again.': ['खूप प्रयत्न झाले. एक मिनिट थांबून पुन्हा प्रयत्न करा.', 'बहुत से प्रयास हुए। एक मिनट रुककर फिर कोशिश करें।'],
  'Delivery is unavailable. You can email me directly.': ['संदेश पाठवता आला नाही. मला थेट ईमेल करा.', 'संदेश नहीं भेजा जा सका। आप मुझे सीधे ईमेल कर सकते हैं।'],
  'Delivery could not be confirmed. You can email me directly.': ['संदेश पोहोचल्याची खात्री झाली नाही. मला थेट ईमेल करा.', 'डिलीवरी की पुष्टि नहीं हुई। आप मुझे सीधे ईमेल कर सकते हैं।'],
  'Request a quote for': ['या सेवेसाठी कोटेशन मागवा', 'इस सेवा के लिए कोटेशन माँगें'],
  'Discuss your request on Business WhatsApp': ['बिझनेस WhatsApp वर विनंतीबद्दल बोला', 'बिज़नेस WhatsApp पर अनुरोध पर बात करें'],
  'Required field.': ['ही माहिती आवश्यक आहे.', 'यह जानकारी आवश्यक है।'],
  'Enter a valid email address.': ['वैध ईमेल पत्ता लिहा.', 'मान्य ईमेल पता दर्ज करें।'],
  'Ask SJ': ['Ask SJ', 'Ask SJ'], 'Developer terminal': ['डेव्हलपर टर्मिनल', 'डेवलपर टर्मिनल'],
  'Open interactive terminal': ['इंटरॅक्टिव्ह टर्मिनल उघडा', 'इंटरैक्टिव टर्मिनल खोलें'],
  'Portfolio-based smart assistant': ['पोर्टफोलिओवर आधारित स्मार्ट सहाय्यक', 'पोर्टफोलियो पर आधारित स्मार्ट सहायक'],
  'Ask about my background, projects, résumé or how to get in touch.': ['माझी पार्श्वभूमी, प्रकल्प, रेझ्युमे किंवा संपर्काबद्दल विचारा.', 'मेरी पृष्ठभूमि, प्रोजेक्ट, रिज़्यूमे या संपर्क के बारे में पूछें।'],
  'Ask a question': ['प्रश्न विचारा', 'सवाल पूछें'], Send: ['पाठवा', 'भेजें'],
  'Reset chat': ['चॅट रीसेट करा', 'चैट रीसेट करें'], 'Typing…': ['लिहित आहे…', 'लिख रहा है…'],
  'That information isn’t in my portfolio. Please contact me directly.': ['ती माहिती माझ्या पोर्टफोलिओत नाही. कृपया माझ्याशी थेट संपर्क करा.', 'वह जानकारी मेरे पोर्टफोलियो में नहीं है। कृपया मुझसे सीधे संपर्क करें।'],
  'Type help for available commands.': ['उपलब्ध आदेशांसाठी help लिहा.', 'उपलब्ध कमांड के लिए help लिखें।'],
  Command: ['आदेश', 'कमांड'], Run: ['चालवा', 'चलाएँ'],
  'Unknown command. Type help.': ['अनोळखी आदेश. help लिहा.', 'अनजान कमांड। help लिखें।'],
  'Theme switched.': ['थीम बदलली.', 'थीम बदल गई।'],
  'Quick links': ['झटपट दुवे', 'त्वरित लिंक'],
  'Back to top': ['वर जा', 'ऊपर जाएँ'], 'Privacy & install': ['गोपनीयता आणि इंस्टॉल', 'गोपनीयता और इंस्टॉल'],
  'Privacy': ['गोपनीयता', 'गोपनीयता'], 'Install portfolio': ['पोर्टफोलिओ इंस्टॉल करा', 'पोर्टफोलियो इंस्टॉल करें'],
  'Designed & developed by Shubham Jadhav': ['डिझाइन आणि विकास: शुभम जाधव', 'डिज़ाइन और डेवलपमेंट: शुभम जाधव'],
  'Software developer based in Pune, India.': ['पुणे, भारत येथील सॉफ्टवेअर डेव्हलपर.', 'पुणे, भारत में सॉफ्टवेयर डेवलपर।'],
  'Optional analytics are off unless you opt in. They use an anonymous browser identifier and coarse device, referral and country categories. We do not store IP addresses. Aggregate data expires after 95 days. Contact details go to my Gmail when you submit the form.': ['तुम्ही संमती दिल्याशिवाय वैकल्पिक विश्लेषण बंद असते. यात अनामिक ब्राउझर ओळख आणि सामान्य डिव्हाइस, संदर्भ व देश श्रेण्या वापरतात. IP पत्ते साठवले जात नाहीत. एकत्रित डेटा ९५ दिवसांनी हटतो. फॉर्म पाठवल्यावर संपर्क माहिती माझ्या Gmail वर जाते.', 'आपकी सहमति के बिना वैकल्पिक एनालिटिक्स बंद रहता है। इसमें एक अनाम ब्राउज़र पहचान और सामान्य डिवाइस, रेफ़रल और देश श्रेणियाँ उपयोग होती हैं। IP पते सहेजे नहीं जाते। समेकित डेटा 95 दिन बाद हटता है। फ़ॉर्म भेजने पर संपर्क जानकारी मेरे Gmail पर जाती है।'],
  'Allow optional analytics': ['वैकल्पिक विश्लेषणाला संमती द्या', 'वैकल्पिक एनालिटिक्स की अनुमति दें'],
  'Disable analytics': ['विश्लेषण बंद करा', 'एनालिटिक्स बंद करें'],
  'Analytics are unavailable on this deployment.': ['या आवृत्तीत विश्लेषण उपलब्ध नाही.', 'इस डिप्लॉयमेंट पर एनालिटिक्स उपलब्ध नहीं है।'],
  'In iPhone Safari, use Share → Add to Home Screen. In other supported browsers, use the browser’s install option.': ['iPhone Safari मध्ये Share → Add to Home Screen निवडा. इतर समर्थित ब्राउझरमध्ये इंस्टॉल पर्याय वापरा.', 'iPhone Safari में Share → Add to Home Screen चुनें। अन्य समर्थित ब्राउज़र में इंस्टॉल विकल्प इस्तेमाल करें।'],
};
const LanguageContext = createContext(null);
function pathLanguage() {
  const match = location.pathname.match(/^\/(mr|hi)(?:\/|$)/);
  if (match) return match[1];
  try {
    const saved = localStorage.getItem('sj-portfolio-language');
    if (Object.hasOwn(languages, saved)) return saved;
  } catch { /* Storage is optional. */ }
  return 'en';
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(pathLanguage);
  const isResume = /^\/(?:mr\/|hi\/)?resume\/?$/.test(location.pathname);
  function t(value) {
    if (Array.isArray(value)) return words(language, value);
    if (language === 'en') return value;
    return dictionary[value]?.[language === 'mr' ? 0 : 1] ?? value;
  }

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = (isResume ? t('Resume') + ' | ' : '') + words(language, titles);
    document.querySelector('meta[name="description"]')?.setAttribute('content', words(language, descriptions));
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', site + localizedPath(language, isResume));
  }, [language, isResume]);

  function select(value) {
    if (!Object.hasOwn(languages, value)) return;
    setLanguage(value);
    try { localStorage.setItem('sj-portfolio-language', value); } catch { /* Storage is optional. */ }
    history.replaceState(null, '', localizedPath(value, isResume) + location.search + location.hash);
  }
  return <LanguageContext.Provider value={{ language, t, select, isResume, locale: locale[language] }}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);
