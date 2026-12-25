import type { AnimalSlug } from "./constants";

export interface SourceLink {
  label: string;
  url: string;
}

export interface FeedSeedItem {
  name: string;
  nameMr: string;
  nameHi: string;
  catalogueGroup: "bharda_pashu_khadya";
  animalSlugs: AnimalSlug[];
  descriptionEn: string;
  descriptionMr: string;
  descriptionHi: string;
  benefitsEn: string;
  benefitsMr: string;
  benefitsHi: string;
  precautionsEn: string;
  precautionsMr: string;
  precautionsHi: string;
  storageEn: string;
  storageMr: string;
  storageHi: string;
  nutritionNotes: string;
  sourceUrls: SourceLink[];
  verificationStatus: "verified" | "pending_verification";
}

/**
 * The 12 requested feed products under BHARDA & PASHU KHADYA.
 * - ZERO images added (image_url is strictly "" so admin uploads manually).
 * - ZERO unsupported guarantees or invented nutritional percentages.
 * - Only evidence-supported animals are pre-assigned; unverified branded items
 *   remain unassigned ([]) with verificationStatus="pending_verification" for
 *   the admin to confirm.
 */
export const BHARDA_SEED_PRODUCTS: readonly FeedSeedItem[] = [
  {
    name: "Maka Bharda",
    nameMr: "मका भरडा",
    nameHi: "मक्का भर्दा",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes", "goats", "sheep"],
    descriptionEn:
      "Coarsely ground maize (corn) grain used as an energy-rich concentrate ingredient in balanced livestock rations.",
    descriptionMr:
      "भरडलेला मका हा पशुखाद्यातील ऊर्जेने समृद्ध घटक म्हणून संतुलित आहारात वापरला जातो.",
    descriptionHi:
      "दरदरा पिसा हुआ मक्का संतुलित पशुआहार में ऊर्जा प्रदान करने वाले मुख्य घटक के रूप में उपयोग किया जाता है।",
    benefitsEn:
      "Provides digestible starch energy, supports daily body maintenance, is palatable to ruminants, and blends well with roughage and protein oilcakes.",
    benefitsMr:
      "पचण्याजोगी ऊर्जा देते, दैनंदिन शरीर पोषणास मदत करते, जनावरांना चवदार लागते आणि चारा व पेंडीसोबत सहज मिसळते.",
    benefitsHi:
      "पाचन योग्य ऊर्जा देता है, शरीर के दैनिक रखरखाव में सहायक है, पशु इसे पसंद करते हैं और चारे व खली के साथ आसानी से मिल जाता है।",
    precautionsEn:
      "Prefer coarse bharda over very fine flour and always feed alongside adequate dry or green roughage to help maintain healthy rumen digestion.",
    precautionsMr:
      "बारीक पिठाऐवजी जाड भरडा वापरावा आणि पचन संतुलित राहण्यासाठी पुरेशा सुक्या किंवा हिरव्या चाऱ्यासोबत द्यावा.",
    precautionsHi:
      "बहुत बारीक आटे की बजाय दरदरा भर्दा दें और पाचन संतुलित रखने के लिए पर्याप्त सूखे या हरे चारे के साथ खिलाएँ।",
    storageEn:
      "Store in a clean, dry, well-ventilated place away from moisture and rodents to prevent fungal growth.",
    storageMr:
      "बुरशी टाळण्यासाठी स्वच्छ, कोरड्या आणि हवेशीर जागी ओलावा व उंदरांपासून दूर साठवा.",
    storageHi:
      "फफूंद से बचाने के लिए साफ, सूखी और हवादार जगह पर नमी व चूहों से दूर रखें।",
    nutritionNotes:
      "Energy-dense cereal concentrate; exact composition varies with grain quality and moisture. Refer to NDDB/ICAR ration guidelines.",
    sourceUrls: [
      { label: "NDDB Ration Balancing Guidelines", url: "https://www.nddb.coop" },
      { label: "ICAR Animal Nutrition", url: "https://icar.org.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Chana Bharda",
    nameMr: "चणा भरडा",
    nameHi: "चना भर्दा",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes", "goats", "sheep"],
    descriptionEn:
      "Coarsely crushed Bengal gram (chickpea) by-product obtained from dal milling, commonly used in ruminant concentrate mixtures.",
    descriptionMr:
      "डाळ गिरणीतून मिळणारा जाड भरडलेला हरभरा/चणा घटक, जो पशुखाद्य मिश्रणात वापरला जातो.",
    descriptionHi:
      "दाल मिल से प्राप्त दरदरा कुटा हुआ चना उप-उत्पाद, जो पशुआहार मिश्रण में उपयोग होता है।",
    benefitsEn:
      "Supplies natural plant protein and digestible fibre, is generally palatable, and complements cereal grains and dry fodder in balanced rations.",
    benefitsMr:
      "नैसर्गिक वनस्पती प्रथिने आणि पचण्याजोगा तंतुमय घटक पुरवते, चवदार असते आणि संतुलित आहारात धान्य व सुक्या चाऱ्याला पूरक ठरते.",
    benefitsHi:
      "प्राकृतिक वनस्पति प्रोटीन और पाचन योग्य रेशा प्रदान करता है, स्वादिष्ट होता है और संतुलित आहार में अनाज व सूखे चारे का पूरक है।",
    precautionsEn:
      "Introduce gradually into the ration and check exact fibre-to-kernel ratio based on the milling batch. Adjust quantities to match total dietary balance.",
    precautionsMr:
      "आहारात हळूहळू समावेश करा आणि प्रत्येक बॅचमधील भुसा व डाळ तुकड्यांचे प्रमाण तपासा.",
    precautionsHi:
      "आहार में धीरे-धीरे शामिल करें और बैच के अनुसार छिलके व दानों के अनुपात की जाँच करें।",
    storageEn: "Keep sealed in dry bags raised off the floor on pallets in a cool dry space.",
    storageMr: "जमिनीपासून उंचावर कोरड्या जागी हवाबंद गोणीत साठवून ठेवा.",
    storageHi: "जमीन से ऊपर सूखी और ठंडी जगह पर बंद बोरियों में रखें।",
    nutritionNotes:
      "Intermediate pulse by-product; protein and fibre levels depend strongly on proportion of kernel versus outer husk.",
    sourceUrls: [
      { label: "ICAR Pulse By-products Overview", url: "https://icar.org.in" },
      { label: "Dairy Knowledge Portal (NDDB)", url: "https://www.dairyknowledge.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Doodh Wad",
    nameMr: "Doodh Wad",
    nameHi: "Doodh Wad",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: [],
    descriptionEn:
      "Cattle feed supplement entry kept in the Bharada & Pashu Khadya catalogue. Exact manufacturer label and ingredient composition are pending administrator verification.",
    descriptionMr:
      "भरडा व पशुखाद्य यादीतील हे एक पशुखाद्य उत्पादन आहे. याचे नेमके घटक, उत्पादक माहिती आणि वापर प्रमाण प्रशासकाच्या पडताळणीनंतर अद्ययावत केले जाईल.",
    descriptionHi:
      "भर्दा एवं पशुआहार सूची का यह एक पशुआहार उत्पाद है। इसकी सटीक सामग्री, निर्माता जानकारी और उपयोग मात्रा प्रशासक सत्यापन के बाद अपडेट की जाएगी।",
    benefitsEn:
      "Pending verification of the exact bag label and manufacturer specifications before listing product-specific benefits.",
    benefitsMr: "अचूक पिशवी लेबल व उत्पादक माहिती पडताळल्यानंतरच विशिष्ट फायदे जोडले जातील.",
    benefitsHi: "सटीक बैग लेबल और निर्माता विवरण की पुष्टि के बाद विशिष्ट लाभ जोड़े जाएँगे।",
    precautionsEn: "Follow the feeding directions printed on the original product bag.",
    precautionsMr: "मूळ पिशवीवर दिलेल्या खाऊ घालण्याच्या सूचनांचे पालन करा.",
    precautionsHi: "मूल बैग पर दिए गए खिलाने के निर्देशों का पालन करें।",
    storageEn: "Store in a dry, cool place away from direct sunlight and damp walls.",
    storageMr: "ओलावा व थेट उन्हापासून दूर कोरड्या जागी साठवा.",
    storageHi: "नमी और सीधी धूप से दूर सूखी जगह पर रखें।",
    nutritionNotes:
      "Pending admin verification — do not assume identical composition with other supplements.",
    sourceUrls: [],
    verificationStatus: "pending_verification",
  },
  {
    name: "Khilar Cow",
    nameMr: "Khilar Cow",
    nameHi: "Khilar Cow",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: [],
    descriptionEn:
      "Regional cattle feed entry listed separately from Doodh Wad. Exact brand specifications, bag composition, and suitable animal categories are pending administrator confirmation.",
    descriptionMr:
      "Doodh Wad पेक्षा स्वतंत्र ठेवलेले हे प्रादेशिक पशुखाद्य उत्पादन आहे. नेमके घटक व योग्य प्राणी निवड प्रशासकाच्या पडताळणीसाठी प्रलंबित आहे.",
    descriptionHi:
      "Doodh Wad से अलग सूचीबद्ध यह एक क्षेत्रीय पशुआहार उत्पाद है। सटीक सामग्री व उपयुक्त पशु चयन प्रशासक की पुष्टि के लिए लंबित है।",
    benefitsEn:
      "Pending verification of the exact product bag label and manufacturer nutrition sheet.",
    benefitsMr: "मूळ उत्पादक माहिती व लेबल पडताळल्यानंतर फायदे अद्ययावत केले जातील.",
    benefitsHi: "मूल उत्पादक जानकारी और लेबल सत्यापन के बाद लाभ अपडेट किए जाएँगे।",
    precautionsEn: "Confirm feeding quantity against the original product packaging or veterinary advice.",
    precautionsMr: "मूळ पॅकिंगवरील सूचना किंवा पशुवैद्यकीय सल्ल्यानुसार वापर करा.",
    precautionsHi: "मूल पैकेजिंग या पशुचिकित्सक की सलाह के अनुसार उपयोग करें।",
    storageEn: "Store dry, sealed, and off the floor in a ventilated room.",
    storageMr: "हवेशीर व कोरड्या जागी जमिनीपासून उंचावर साठवा.",
    storageHi: "हवादार और सूखी जगह पर जमीन से ऊपर रखें।",
    nutritionNotes: "Pending admin verification of exact manufacturer label.",
    sourceUrls: [],
    verificationStatus: "pending_verification",
  },
  {
    name: "Maharashtra Kesari",
    nameMr: "Maharashtra Kesari",
    nameHi: "Maharashtra Kesari",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: [],
    descriptionEn:
      "Brand/product entry in the regional cattle feed catalogue. Exact manufacturer name, packaging composition, and target animal suitability are pending administrator verification.",
    descriptionMr:
      "प्रादेशिक पशुखाद्य यादीतील हे स्वतंत्र ब्रँड उत्पादन आहे. नेमकी उत्पादक कंपनी, घटक आणि वापरण्याची माहिती प्रशासकाच्या पडताळणीसाठी प्रलंबित आहे.",
    descriptionHi:
      "क्षेत्रीय पशुआहार सूची में यह अलग ब्रांड उत्पाद है। सटीक निर्माता कंपनी, सामग्री और उपयोग की जानकारी प्रशासक सत्यापन के लिए लंबित है।",
    benefitsEn:
      "Pending official manufacturer label verification before publishing specific nutritional or performance claims.",
    benefitsMr: "अधिकृत उत्पादक लेबल पडताळल्यानंतरच फायदे अद्ययावत केले जातील.",
    benefitsHi: "आधिकारिक निर्माता लेबल की पुष्टि के बाद ही लाभ जोड़े जाएँगे।",
    precautionsEn: "Use strictly as directed on the original manufacturer bag.",
    precautionsMr: "मूळ उत्पादनाच्या पिशवीवरील सूचनांनुसारच वापर करा.",
    precautionsHi: "मूल उत्पाद बैग पर लिखे निर्देशों के अनुसार ही उपयोग करें।",
    storageEn: "Keep sealed in a cool, dry place free from pests and moisture.",
    storageMr: "ओलावा व किडींपासून दूर कोरड्या जागी बंद ठेवा.",
    storageHi: "नमी और कीटों से दूर सूखी जगह पर बंद रखें।",
    nutritionNotes: "Pending admin verification of exact bag specifications.",
    sourceUrls: [],
    verificationStatus: "pending_verification",
  },
  {
    name: "Chana Phol",
    nameMr: "चणा फोल",
    nameHi: "चना फोल",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes", "goats", "sheep"],
    descriptionEn:
      "Outer husk and chipped split-hull fraction generated during Bengal gram (chickpea) dehulling, used as a fibrous roughage/by-product in ruminant diets.",
    descriptionMr:
      "हरभरा किंवा चणा सडताना निघणारी टरफले व लहान तुकड्यांचा तंतुमय घटक, जो जनावरांच्या आहारात वापरला जातो.",
    descriptionHi:
      "चना छीलते समय निकलने वाला बाहरी छिलका और टूटे अंश, जिसे पशुओं के आहार में रेशेदार उप-उत्पाद के रूप में दिया जाता है।",
    benefitsEn:
      "Adds digestible dietary fibre to ruminant rations, helps provide bulk when combined with concentrate grains, and utilises local pulse-milling by-products.",
    benefitsMr:
      "आहारात तंतुमय घटक वाढवते, खुराक व धान्यासोबत योग्य संतुलन राखण्यास मदत करते आणि स्थानिक उप-उत्पादनाचा चांगला उपयोग होतो.",
    benefitsHi:
      "आहार में रेशा जोड़ता है, अनाज व दाने के साथ संतुलन बनाने में सहायक है और स्थानीय मिल उप-उत्पाद का उपयोगी स्रोत है।",
    precautionsEn:
      "Use as part of a balanced ration alongside green/dry fodder and a suitable protein source, as hull fractions contain less protein than inner dal kernels.",
    precautionsMr:
      "यामध्ये प्रथिनांचे प्रमाण कमी असल्याने हिरवा/सुका चारा आणि योग्य प्रथिनयुक्त खुराकासोबत संतुलित प्रमाणात द्या.",
    precautionsHi:
      "छिलके में प्रोटीन कम होता है, इसलिए इसे हरे/सूखे चारे और उपयुक्त प्रोटीन स्रोत के साथ संतुलित मात्रा में दें।",
    storageEn: "Keep completely dry to avoid clumping, heat buildup, or mould.",
    storageMr: "ओलावा किंवा बुरशी होऊ नये म्हणून पूर्ण कोरड्या जागी साठवा.",
    storageHi: "गांठ या फफूंद से बचने के लिए पूरी तरह सूखी जगह पर रखें।",
    nutritionNotes:
      "Fibrous chickpea hull by-product; exact crude fibre and protein vary with the proportion of broken kernels remaining.",
    sourceUrls: [
      { label: "ICAR Feed Resources", url: "https://icar.org.in" },
      { label: "Dairy Knowledge Portal (NDDB)", url: "https://www.dairyknowledge.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Shengdana Pend",
    nameMr: "शेंगदाणा पेंड",
    nameHi: "मूंगफली खली (शेंगदाणा पेंड)",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes", "goats", "sheep"],
    descriptionEn:
      "Groundnut (peanut) oilcake remaining after oil extraction from peanut kernels — one of India's widely used plant-protein feed supplements.",
    descriptionMr:
      "शेंगदाण्यातून तेल काढल्यानंतर उरणारी पेंड ही पशुखाद्यातील प्रमुख वनस्पती प्रथिन पूरक मानली जाते.",
    descriptionHi:
      "मूंगफली से तेल निकालने के बाद बचने वाली खली पशुआहार में प्रयुक्त एक प्रमुख वनस्पति प्रोटीन पूरक है।",
    benefitsEn:
      "Highly palatable source of plant protein and digestible energy that complements cereal grains and fibrous roughages in balanced ruminant diets.",
    benefitsMr:
      "अत्यंत चवदार असून प्रथिने व पचण्याजोगी ऊर्जा देते; धान्य व चाऱ्यासोबत संतुलित आहारासाठी उपयुक्त आहे.",
    benefitsHi:
      "अत्यंत स्वादिष्ट प्रोटीन और पाचन योग्य ऊर्जा का स्रोत है; अनाज व चारे के साथ संतुलित आहार में सहायक है।",
    precautionsEn:
      "Feed in balanced quantities (excessively high proportions may have a laxative effect). Always check carefully for mould/fungus because groundnut cake is sensitive to humidity and aflatoxin risk.",
    precautionsMr:
      "संतुलित प्रमाणातच द्या (अतिप्रमाण पचनास जड किंवा पातळ जुलाब करू शकते). आर्द्रतेमुळे बुरशी व अफलाटॉक्सिनचा धोका असल्याने स्वच्छता तपासा.",
    precautionsHi:
      "संतुलित मात्रा में ही दें (अधिक मात्रा से दस्त हो सकते हैं)। नमी से फफूंद व अफलाटॉक्सिन के जोखिम के कारण गुणवत्ता अवश्य जाँचें।",
    storageEn:
      "Store strictly in a cool, dry, well-ventilated space with low humidity; discard any visibly mouldy cake.",
    storageMr:
      "कमी आर्द्रतेच्या, कोरड्या व हवेशीर जागी साठवा; बुरशी लागलेली पेंड वापरू नका.",
    storageHi:
      "कम नमी वाली सूखी व हवादार जगह पर रखें; फफूंद लगी खली का उपयोग न करें।",
    nutritionNotes:
      "Protein- and energy-rich oilcake (NDDB lists wide variation depending on decorticated vs. undecorticated and expeller vs. solvent extraction).",
    sourceUrls: [
      { label: "NDDB Groundnut Cake Reference", url: "https://www.nddb.coop" },
      { label: "Dairy Knowledge Portal", url: "https://www.dairyknowledge.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Rai Pend",
    nameMr: "राई पेंड (मोहरी पेंड)",
    nameHi: "सरसों / राई खली",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes"],
    descriptionEn:
      "Mustard/rapeseed oilcake obtained after oil extraction, widely used as a plant-protein concentrate ingredient in ruminant dairy rations.",
    descriptionMr:
      "मोहरी किंवा राईमधून तेल काढल्यानंतर उरणारी पेंड, जी दुभत्या जनावरांच्या संतुलित आहारात प्रथिनांसाठी वापरली जाते.",
    descriptionHi:
      "सरसों या राई से तेल निकालने के बाद बचने वाली खली, जो दुधारू पशुओं के संतुलित आहार में प्रोटीन घटक के रूप में प्रयुक्त होती है।",
    benefitsEn:
      "Supplies valuable plant protein and natural minerals such as calcium and phosphorus as part of a balanced concentrate mixture.",
    benefitsMr:
      "संतुलित पशुखाद्य मिश्रणात वनस्पती प्रथिने तसेच कॅल्शियम व फॉस्फरससारखी नैसर्गिक खनिजे पुरवते.",
    benefitsHi:
      "संतुलित आहार मिश्रण में वनस्पति प्रोटीन के साथ कैल्शियम और फॉस्फोरस जैसे प्राकृतिक खनिज प्रदान करती है।",
    precautionsEn:
      "Has a slightly pungent taste; introduce gradually so animals adjust. Because mustard seed by-products can contain glucosinolates, avoid excessive raw inclusion and ensure purity free from adulterants.",
    precautionsMr:
      "चव थोडी तिखट असल्यामुळे आहारात हळूहळू समावेश करा. अतिप्रमाणात कच्ची पेंड देणे टाळा आणि भेसळमुक्त असल्याची खात्री करा.",
    precautionsHi:
      "थोड़े तीखे स्वाद के कारण इसे धीरे-धीरे आहार में शामिल करें। अधिक मात्रा में कच्ची खली न दें और शुद्धता की जाँच करें।",
    storageEn: "Keep sealed in a dry, cool room away from rain and dampness.",
    storageMr: "पाऊस व ओलाव्यापासून दूर थंड व कोरड्या जागी बंद साठवा.",
    storageHi: "बारिश और नमी से दूर ठंडी व सूखी जगह पर बंद रखें।",
    nutritionNotes:
      "Oilcake protein supplement; exact fat and protein depend on expeller versus solvent-extraction processing.",
    sourceUrls: [
      { label: "NDDB Mustard/Rapeseed Cake Reference", url: "https://www.nddb.coop" },
      { label: "Dairy Knowledge Portal", url: "https://www.dairyknowledge.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Maka Tukda",
    nameMr: "मका तुकडा",
    nameHi: "मक्का टुकड़ा (दलिया)",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes", "hens"],
    descriptionEn:
      "Coarsely cracked maize pieces (corn grits) commonly used as a clean, palatable energy ingredient in both cattle rations and poultry diets.",
    descriptionMr:
      "जाडसर भरडलेले मक्याचे तुकडे, जे गाय-म्हशींच्या आहारात तसेच कोंबड्यांच्या खाद्यात ऊर्जेचा स्रोत म्हणून वापरले जातात.",
    descriptionHi:
      "दरदरे टूटे हुए मक्के के दाने, जो गाय-भैंस और मुर्गियों दोनों के आहार में ऊर्जा के स्रोत के रूप में उपयोगी हैं।",
    benefitsEn:
      "Easy-to-feed cracked texture provides metabolisable carbohydrate energy; suitable for mixing in poultry scratch/grower rations and coarse cattle concentrates.",
    benefitsMr:
      "पचण्याजोगी कर्बोदक ऊर्जा देते; कोंबड्यांच्या खाद्यासाठी आणि जनावरांच्या मिश्र खुराकात मिसळण्यास सोपे असते.",
    benefitsHi:
      "पाचन योग्य कार्बोहाइड्रेट ऊर्जा देता है; मुर्गियों के दाने व मवेशियों के मिश्रित आहार में मिलाने के लिए सुविधाजनक है।",
    precautionsEn:
      "Always inspect for cleanliness and dryness; pair with proper roughage for cattle and with balanced protein/mineral sources for poultry.",
    precautionsMr:
      "स्वच्छ व कोरडा असल्याची खात्री करा. जनावरांसाठी चाऱ्यासोबत आणि कोंबड्यांसाठी संतुलित प्रथिन व खनिज घटकांसोबत द्या.",
    precautionsHi:
      "साफ और सूखा होने की जाँच करें। मवेशियों को चारे के साथ और मुर्गियों को संतुलित प्रोटीन व खनिज के साथ दें।",
    storageEn: "Store in dry, pest-free sacks elevated from concrete floors.",
    storageMr: "ओलावा व किडींपासून दूर जमिनीपासून उंचावर कोरड्या गोणीत साठवा.",
    storageHi: "नमी और कीटों से दूर फर्श से ऊपर सूखी बोरियों में रखें।",
    nutritionNotes:
      "Starch-rich cracked maize energy source; moisture control helps avoid mycotoxins.",
    sourceUrls: [
      { label: "ICAR Livestock & Poultry Feed Info", url: "https://icar.org.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Goli Pend",
    nameMr: "गोळी पेंड",
    nameHi: "गोली पेंड (पेलेट पशुआहार)",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes"],
    descriptionEn:
      "Pelleted compound cattle feed (goli pend) manufactured to combine energy, protein, fibre, and mineral ingredients in uniform bite-sized pellets.",
    descriptionMr:
      "धान्य, प्रथिने, तंतुमय घटक व खनिजे एकत्र करून बनवलेले गोळी स्वरूपातील पशुखाद्य (पेलेट फीड).",
    descriptionHi:
      "ऊर्जा, प्रोटीन, रेशा और खनिज तत्वों को मिलाकर बनाया गया गोली रूपी (पेलेट) पशुआहार।",
    benefitsEn:
      "Uniform pellet shape helps reduce selective eating and feed dust waste, making it easier for dairy cows and buffaloes to receive a consistent bite.",
    benefitsMr:
      "एकसारख्या गोळ्यांमुळे जनावरांचे निवडक खाणे व भुुकटी वाया जाणे कमी होते आणि प्रत्येक घासात संतुलित घटक मिळतात.",
    benefitsHi:
      "एक समान गोली के आकार से पशु चुन-चुन कर नहीं खाते, धूल की बर्बादी कम होती है और संतुलित आहार लेने में आसानी रहती है।",
    precautionsEn:
      "Check the specific bag label for exact ingredients, recommended daily quantity, and manufacturer type before feeding. Always provide clean drinking water.",
    precautionsMr:
      "वापरण्यापूर्वी मूळ पिशवीवरील घटक व शिफारस केलेले प्रमाण तपासा आणि जनावरांना नेहमी स्वच्छ पिण्याचे पाणी द्या.",
    precautionsHi:
      "खिलाने से पहले बैग लेबल पर सामग्री व मात्रा जाँचें और पशुओं को हमेशा साफ पीने का पानी उपलब्ध रखें।",
    storageEn: "Keep bags tightly closed in a cool, dry shed away from moisture.",
    storageMr: "ओलाव्यापासून दूर थंड व कोरड्या गोदामात गोण्या घट्ट बंद करून ठेवा.",
    storageHi: "नमी से दूर ठंडे व सूखे स्थान पर बोरियाँ अच्छी तरह बंद करके रखें।",
    nutritionNotes:
      "Varies by manufacturer brand/grade; verify actual bag tag specifications.",
    sourceUrls: [
      { label: "NDDB Compound Cattle Feed Standards", url: "https://www.nddb.coop" },
      { label: "ICAR Animal Nutrition", url: "https://icar.org.in" },
    ],
    verificationStatus: "verified",
  },
  {
    name: "Yashodhan",
    nameMr: "Yashodhan",
    nameHi: "Yashodhan",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: [],
    descriptionEn:
      "Branded regional animal feed entry listed separately in the catalogue. Exact product variant, official composition, and target animal categories are pending administrator verification.",
    descriptionMr:
      "यादीत स्वतंत्रपणे जोडलेले हे ब्रँडेड पशुखाद्य उत्पादन आहे. याचा नेमका प्रकार, घटक आणि योग्य प्राणी श्रेणी प्रशासकाच्या पडताळणीसाठी प्रलंबित आहे.",
    descriptionHi:
      "सूची में अलग से जोड़ा गया यह एक ब्रांडेड पशुआहार उत्पाद है। इसका सटीक प्रकार, सामग्री और उपयुक्त पशु श्रेणी प्रशासक सत्यापन के लिए लंबित है।",
    benefitsEn:
      "Pending verification of the exact product bag label and official manufacturer sheet.",
    benefitsMr: "मूळ उत्पादक माहिती व बॅग लेबल पडताळल्यानंतरच फायदे अद्ययावत केले जातील.",
    benefitsHi: "मूल उत्पादक जानकारी और बैग लेबल की पुष्टि के बाद ही लाभ अपडेट किए जाएँगे।",
    precautionsEn: "Follow feeding guidelines printed on the exact product bag supplied.",
    precautionsMr: "दिलेल्या मूळ उत्पादनाच्या पिशवीवरील सूचनांनुसारच वापर करा.",
    precautionsHi: "दिए गए मूल उत्पाद बैग पर छपे निर्देशों के अनुसार उपयोग करें।",
    storageEn: "Store sealed in a dry, cool, ventilated place.",
    storageMr: "कोरड्या, थंड व हवेशीर जागी बंद साठवा.",
    storageHi: "सूखी, ठंडी और हवादार जगह पर बंद रखें।",
    nutritionNotes:
      "Pending admin verification — confirm exact brand/variant label before assigning animals.",
    sourceUrls: [],
    verificationStatus: "pending_verification",
  },
  {
    name: "Tiwana",
    nameMr: "Tiwana",
    nameHi: "Tiwana",
    catalogueGroup: "bharda_pashu_khadya",
    animalSlugs: ["cow", "buffaloes"],
    descriptionEn:
      "Tiwana Nutrition compound bovine feed brand offering stage-specific formulations designed for dairy cows and buffaloes (such as calf, transition, and lactation feeds).",
    descriptionMr:
      "तिवाना न्यूट्रिशन (Tiwana) हा दुभत्या गायी व म्हशींसाठी विविध टप्प्यांनुसार (वासरू, गर्भधारणा काळ व दुग्धोत्पादन काळ) संतुलित पशुखाद्य देणारा ब्रँड आहे.",
    descriptionHi:
      "तिवाना न्यूट्रिशन (Tiwana) गायों और भैंसों के अलग-अलग जीवन चरणों (बछड़ा, गाभिन व दुग्ध काल) के लिए संतुलित पशुआहार बनाने वाला ब्रांड है।",
    benefitsEn:
      "According to official manufacturer guidance, Tiwana formulations combine protein sources, digestible energy, vitamins, chelated minerals, and yeast cultures to support bovine nutrition across lifecycle stages. Confirm exact variant details on the stocked bag.",
    benefitsMr:
      "अधिकृत उत्पादक माहितीनुसार, तिवाना पशुखाद्यात प्रथिने, ऊर्जा, जीवनसत्त्वे, खनिजे व यीस्ट कल्चर यांचा समावेश असतो. नेमक्या प्रकाराचे तपशील उपलब्ध पिशवीवरील लेबलवर तपासा.",
    benefitsHi:
      "आधिकारिक निर्माता जानकारी के अनुसार, तिवाना उत्पादों में प्रोटीन, ऊर्जा, विटामिन, खनिज और यीस्ट कल्चर शामिल होते हैं। उपलब्ध बैग पर सटीक वेरिएंट का विवरण देखें।",
    precautionsEn:
      "Select the appropriate Tiwana variant matching the animal's stage (calf, dry/transition, or lactating) and follow the feeding chart on the bag.",
    precautionsMr:
      "जनावराच्या अवस्थेनुसार (वासरू, भाकड किंवा दुभती) योग्य तिवाना प्रकार निवडा आणि पिशवीवरील तक्त्यानुसार द्या.",
    precautionsHi:
      "पशु की अवस्था (बछड़ा, गाभिन या दुधारू) के अनुसार सही तिवाना वेरिएंट चुनें और बैग पर दिए चार्ट के अनुसार खिलाएँ।",
    storageEn: "Keep sealed in a cool, dry, well-ventilated store away from moisture.",
    storageMr: "ओलाव्यापासून दूर थंड, कोरड्या व हवेशीर जागी बंद साठवा.",
    storageHi: "नमी से दूर ठंडी, सूखी और हवादार जगह पर बंद रखें।",
    nutritionNotes:
      "Exact nutrient specs depend on the specific Tiwana SKU stocked (e.g., calf, dry, or lactation feed). Confirm against bag tag.",
    sourceUrls: [
      { label: "Tiwana Nutrition Official Website", url: "https://tiwana.in" },
    ],
    verificationStatus: "verified",
  },
] as const;
