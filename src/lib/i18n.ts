import type { AnimalSlug } from "./constants";

export type Lang = "en" | "mr" | "hi";

export const LANGUAGES: { code: Lang; label: string; nativeLabel: string }[] = [
  { code: "en", label: "EN", nativeLabel: "English" },
  { code: "mr", label: "मराठी", nativeLabel: "मराठी" },
  { code: "hi", label: "हिन्दी", nativeLabel: "हिन्दी" },
];

export const ANIMAL_NAMES_I18N: Record<AnimalSlug, Record<Lang, string>> = {
  cow: { en: "Cow", mr: "गाय", hi: "गाय" },
  buffaloes: { en: "Buffalo", mr: "म्हैस", hi: "भैंस" },
  goats: { en: "Goat", mr: "शेळी", hi: "बकरी" },
  sheep: { en: "Sheep", mr: "मेंढी", hi: "भेड़" },
  horses: { en: "Horse", mr: "घोडा", hi: "घोड़ा" },
  hens: { en: "Hen", mr: "कोंबडी", hi: "मुर्गी" },
};

export interface Dictionary {
  nav: {
    home: string;
    animalWorld: string;
    catalogue: string;
    about: string;
    gallery: string;
    contact: string;
    call: string;
  };
  animalWorld: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    viewAll: string;
    explore: string;
    hoverHint: string;
    browseAnimals: string;
    photoView: string;
    live3dView: string;
    backToMeadow: string;
  };
  catalogue: {
    eyebrow: string;
    heading: string;
    bhardaGroupTitle: string;
    bhardaGroupSubtitle: string;
    generalGroupTitle: string;
    openFull: string;
    allPublished: string;
    available: string;
    unavailable: string;
    availableHeading: string;
    unavailableHeading: string;
    emptyTitle: string;
    emptySubtitle: string;
    animalEmptySubtitle: string;
    viewDetails: string;
    enquireWhatsapp: string;
    photoPending: string;
    pendingVerification: string;
    suitableAnimals: string;
    unassignedPending: string;
    productCountOne: string;
    productCountMany: string;
    noProductsYet: string;
    backToCatalogue: string;
    introduction: string;
    description: string;
    benefits: string;
    nutritionNotes: string;
    precautions: string;
    storage: string;
    callForEnquiry: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    body1: string;
    body2: string;
    learnMore: string;
    contactUs: string;
  };
  gallery: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    viewGallery: string;
    emptyTitle: string;
    emptySubtitle: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    directPhone: string;
    callNow: string;
    whatsapp: string;
    addressHeading: string;
    addressEmpty: string;
    openMaps: string;
    hoursHeading: string;
    hoursEmpty: string;
  };
  footer: {
    animalCatalogues: string;
    directContact: string;
    whatsappEnquiry: string;
    contactDetails: string;
    rights: string;
  };
  whatsapp: {
    floatLabel: string;
    generalMessage: (biz: string) => string;
    productMessage: (biz: string, product: string, animal?: string) => string;
    animalMessage: (biz: string, animal: string) => string;
  };
  admin: {
    overview: string;
    products: string;
    categories: string;
    gallery: string;
    contact: string;
    security: string;
    addProduct: string;
    editProduct: string;
    saveProduct: string;
    updateProduct: string;
    cancel: string;
    delete: string;
    edit: string;
    publish: string;
    unpublish: string;
    markAvailable: string;
    markUnavailable: string;
    uploadImageOptional: string;
    replaceImage: string;
    removeImage: string;
    optionalNote: string;
    productName: string;
    descEn: string;
    descMr: string;
    descHi: string;
    benefitsEn: string;
    benefitsMr: string;
    benefitsHi: string;
    animalCategories: string;
    catalogueGroup: string;
    groupGeneral: string;
    groupBharda: string;
    publishedLabel: string;
    availableLabel: string;
    sourceLinks: string;
    verificationStatus: string;
    signOut: string;
    viewPublic: string;
  };
}

export const DICT: Record<Lang, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      animalWorld: "Animal World",
      catalogue: "Catalogue",
      about: "About Us",
      gallery: "Gallery",
      contact: "Contact",
      call: "Call",
    },
    animalWorld: {
      eyebrow: "Animal World",
      heading: "Explore by Animal Category",
      subtitle:
        "Select any of the six categories below to view products assigned to that animal.",
      viewAll: "View All Catalogues",
      explore: "Explore",
      hoverHint: "Hover or click any animal in the meadow to explore its catalogue",
      browseAnimals: "Browse Animals",
      photoView: "Photo View",
      live3dView: "3D Live View",
      backToMeadow: "Back to Meadow",
    },
    catalogue: {
      eyebrow: "Product Catalogue",
      heading: "Animal Feed & Nutrition",
      bhardaGroupTitle: "BHARDA & PASHU KHADYA",
      bhardaGroupSubtitle: "भरडा व पशुखाद्य — Coarsely ground grains, oilcakes, and cattle feed",
      generalGroupTitle: "Other Catalogue Items",
      openFull: "Open Full Catalogue",
      allPublished: "All Published Products",
      available: "Available",
      unavailable: "Unavailable",
      availableHeading: "Available Products",
      unavailableHeading: "Currently Unavailable",
      emptyTitle: "No products added yet.",
      emptySubtitle:
        "Please check back soon or reach out directly on phone or WhatsApp for retail and wholesale feed enquiries.",
      animalEmptySubtitle:
        "No products are currently assigned to this animal category. Contact us directly for feed enquiries.",
      viewDetails: "View Details",
      enquireWhatsapp: "WhatsApp Enquiry",
      photoPending: "Photo pending upload",
      pendingVerification: "Details pending verification",
      suitableAnimals: "Suitable Animals",
      unassignedPending: "Animal assignment pending confirmation",
      productCountOne: "1 product",
      productCountMany: "products",
      noProductsYet: "No products added yet.",
      backToCatalogue: "Back to Catalogue",
      introduction: "Product Overview",
      description: "Description",
      benefits: "Potential Benefits as Feed",
      nutritionNotes: "Nutritional Characteristics",
      precautions: "Feeding Precautions",
      storage: "Storage Information",
      callForEnquiry: "Call for Enquiry",
    },
    about: {
      eyebrow: "About Us",
      heading: "Retail & Wholesale Animal Feed",
      body1:
        "We serve both retail and wholesale customers seeking animal feed supplies — pend, bhusa, chuni, bharda, and cattle feed.",
      body2:
        "Browse our catalogues across six animal categories or contact us directly on phone or WhatsApp for enquiries.",
      learnMore: "Learn More",
      contactUs: "Contact Us",
    },
    gallery: {
      eyebrow: "Gallery",
      heading: "Shop Photographs",
      subtitle: "Real photographs uploaded directly by the business administrator.",
      viewGallery: "View Gallery",
      emptyTitle: "No shop photographs added yet.",
      emptySubtitle:
        "Photographs will appear here once uploaded through the private administrator dashboard.",
    },
    contact: {
      eyebrow: "Contact Us",
      heading: "Connect with Us",
      directPhone: "Direct Phone",
      callNow: "Call Now",
      whatsapp: "WhatsApp",
      addressHeading: "Business Address & Maps",
      addressEmpty:
        "Address will be displayed here once added by the administrator. Please call or WhatsApp any of the numbers above for directions.",
      openMaps: "Open Google Maps",
      hoursHeading: "Business Hours",
      hoursEmpty:
        "Business hours will be published here once supplied by the administrator. Please call ahead to confirm timings.",
    },
    footer: {
      animalCatalogues: "Animal Catalogues",
      directContact: "Direct Contact",
      whatsappEnquiry: "WhatsApp Enquiry",
      contactDetails: "Contact Details",
      rights: "All rights reserved.",
    },
    whatsapp: {
      floatLabel: "Enquire on WhatsApp",
      generalMessage: (biz) =>
        `Namaste ${biz}, I would like to enquire about your animal feed products. Please share more information.`,
      productMessage: (biz, product, animal) =>
        animal
          ? `Namaste ${biz}, I am interested in ${product} (${animal}). Please share more information.`
          : `Namaste ${biz}, I am interested in ${product}. Please share more information.`,
      animalMessage: (biz, animal) =>
        `Namaste ${biz}, I would like to enquire about feed products for ${animal}. Please share more information.`,
    },
    admin: {
      overview: "Overview",
      products: "Products",
      categories: "Categories",
      gallery: "Images & Gallery",
      contact: "Contact Info",
      security: "Security",
      addProduct: "Add Product",
      editProduct: "Edit Product",
      saveProduct: "Save Product",
      updateProduct: "Update Product",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      publish: "Publish",
      unpublish: "Unpublish",
      markAvailable: "Mark Available",
      markUnavailable: "Mark Unavailable",
      uploadImageOptional: "Upload Image (optional)",
      replaceImage: "Replace Image",
      removeImage: "Remove Image",
      optionalNote: "Image is optional — you can save and publish without uploading one.",
      productName: "Product Name",
      descEn: "English Description",
      descMr: "Marathi Description (मराठी)",
      descHi: "Hindi Description (हिन्दी)",
      benefitsEn: "Potential Benefits (English)",
      benefitsMr: "Potential Benefits (मराठी)",
      benefitsHi: "Potential Benefits (हिन्दी)",
      animalCategories: "Suitable Animal Categories (select one or more)",
      catalogueGroup: "Catalogue Group",
      groupGeneral: "General Catalogue",
      groupBharda: "BHARDA & PASHU KHADYA (भरडा व पशुखाद्य)",
      publishedLabel: "Published on public website",
      availableLabel: "Marked as available",
      sourceLinks: "Reference Sources (Admin Only)",
      verificationStatus: "Verification Status",
      signOut: "Sign Out",
      viewPublic: "View Public Site",
    },
  },
  mr: {
    nav: {
      home: "मुख्यपृष्ठ",
      animalWorld: "प्राणी विश्व",
      catalogue: "उत्पादन यादी",
      about: "आमच्याबद्दल",
      gallery: "गॅलरी",
      contact: "संपर्क",
      call: "कॉल",
    },
    animalWorld: {
      eyebrow: "प्राणी विश्व",
      heading: "प्राण्यांनुसार खाद्य यादी पहा",
      subtitle:
        "त्या प्राण्यासाठी नेमलेली पशुखाद्य उत्पादने पाहण्यासाठी खालीलपैकी कोणतीही श्रेणी निवडा.",
      viewAll: "सर्व उत्पादने पहा",
      explore: "पहा",
      hoverHint: "यादी उघडण्यासाठी कोणत्याही प्राण्यावर कर्सर न्या किंवा क्लिक करा",
      browseAnimals: "प्राणी पहा",
      photoView: "फोटो दृश्य",
      live3dView: "3D दृश्य",
      backToMeadow: "मागील पृष्ठावर जा",
    },
    catalogue: {
      eyebrow: "उत्पादन यादी",
      heading: "पशुखाद्य व पोषण",
      bhardaGroupTitle: "भरडा व पशुखाद्य",
      bhardaGroupSubtitle: "भरडलेले धान्य, पेंड व जनावरांचे पशुखाद्य",
      generalGroupTitle: "इतर उत्पादने",
      openFull: "संपूर्ण यादी पहा",
      allPublished: "सर्व प्रकाशित उत्पादने",
      available: "उपलब्ध",
      unavailable: "अनुपलब्ध",
      availableHeading: "उपलब्ध उत्पादने",
      unavailableHeading: "सध्या अनुपलब्ध",
      emptyTitle: "अजून कोणतीही उत्पादने जोडलेली नाहीत.",
      emptySubtitle:
        "रिटेल व होलसेल पशुखाद्य चौकशीसाठी कृपया फोन किंवा व्हॉट्सॲपवर थेट संपर्क साधा.",
      animalEmptySubtitle:
        "या प्राणी श्रेणीसाठी सध्या कोणतीही उत्पादने नेमलेली नाहीत. चौकशीसाठी थेट संपर्क साधा.",
      viewDetails: "माहिती पहा",
      enquireWhatsapp: "व्हॉट्सॲप चौकशी",
      photoPending: "फोटो अपलोड बाकी",
      pendingVerification: "तपशील पडताळणी बाकी",
      suitableAnimals: "योग्य प्राणी",
      unassignedPending: "प्राणी निवड निश्चित होणे बाकी",
      productCountOne: "1 उत्पादन",
      productCountMany: "उत्पादने",
      noProductsYet: "अजून कोणतीही उत्पादने जोडलेली नाहीत.",
      backToCatalogue: "यादीकडे परत जा",
      introduction: "उत्पादन माहिती",
      description: "तपशील",
      benefits: "संभाव्य फायदे",
      nutritionNotes: "पोषण वैशिष्ट्ये",
      precautions: "खाऊ घालतानाची काळजी",
      storage: "साठवणुकीची माहिती",
      callForEnquiry: "चौकशीसाठी कॉल करा",
    },
    about: {
      eyebrow: "आमच्याबद्दल",
      heading: "रिटेल व होलसेल पशुखाद्य विक्रेते",
      body1:
        "आम्ही पेंड, भुसा, चुनी, भरडा आणि विविध प्रकारच्या पशुखाद्यासाठी रिटेल व होलसेल ग्राहकांना सेवा देतो.",
      body2:
        "सहा प्राण्यांच्या श्रेणींनुसार उत्पादन यादी पहा किंवा अधिक माहितीसाठी फोन अथवा व्हॉट्सॲपवर संपर्क साधा.",
      learnMore: "अधिक माहिती",
      contactUs: "संपर्क साधा",
    },
    gallery: {
      eyebrow: "गॅलरी",
      heading: "दुकानाची छायाचित्रे",
      subtitle: "प्रशासकाने अपलोड केलेली दुकानाची खरी छायाचित्रे येथे दिसतील.",
      viewGallery: "गॅलरी पहा",
      emptyTitle: "अजून दुकानाची छायाचित्रे जोडलेली नाहीत.",
      emptySubtitle:
        "प्रशासक डॅशबोर्डवरून फोटो अपलोड केल्यावर ते येथे प्रदर्शित होतील.",
    },
    contact: {
      eyebrow: "संपर्क",
      heading: "आमच्याशी संपर्क साधा",
      directPhone: "थेट संपर्क क्रमांक",
      callNow: "कॉल करा",
      whatsapp: "व्हॉट्सॲप",
      addressHeading: "पत्ता व नकाशा",
      addressEmpty:
        "प्रशासकाने पत्ता जोडल्यावर तो येथे दिसेल. दिशेसाठी वरील क्रमांकांवर संपर्क साधा.",
      openMaps: "Google Maps उघडा",
      hoursHeading: "दुकानाची वेळ",
      hoursEmpty:
        "दुकानाची वेळ प्रशासकाने दिल्यावर येथे दिसेल. कृपया येण्यापूर्वी कॉल करून खात्री करा.",
    },
    footer: {
      animalCatalogues: "प्राणी याद्या",
      directContact: "थेट संपर्क",
      whatsappEnquiry: "व्हॉट्सॲप चौकशी",
      contactDetails: "संपर्क माहिती",
      rights: "सर्व हक्क राखीव.",
    },
    whatsapp: {
      floatLabel: "व्हॉट्सॲपवर चौकशी करा",
      generalMessage: (biz) =>
        `नमस्कार ${biz}, मला आपल्या पशुखाद्य उत्पादनांची माहिती हवी आहे. कृपया अधिक तपशील पाठवा.`,
      productMessage: (biz, product, animal) =>
        animal
          ? `नमस्कार ${biz}, मला ${product} (${animal}) या उत्पादनाबद्दल अधिक माहिती हवी आहे.`
          : `नमस्कार ${biz}, मला ${product} या उत्पादनाबद्दल अधिक माहिती हवी आहे.`,
      animalMessage: (biz, animal) =>
        `नमस्कार ${biz}, मला ${animal} साठी असलेल्या पशुखाद्याची माहिती हवी आहे.`,
    },
    admin: {
      overview: "आढावा",
      products: "उत्पादने",
      categories: "श्रेण्या",
      gallery: "फोटो व गॅलरी",
      contact: "संपर्क माहिती",
      security: "सुरक्षा",
      addProduct: "उत्पादन जोडा",
      editProduct: "उत्पादन संपादित करा",
      saveProduct: "उत्पादन जतन करा",
      updateProduct: "बदल जतन करा",
      cancel: "रद्द करा",
      delete: "हटवा",
      edit: "संपादित करा",
      publish: "प्रकाशित करा",
      unpublish: "अप्रकाशित करा",
      markAvailable: "उपलब्ध करा",
      markUnavailable: "अनुपलब्ध करा",
      uploadImageOptional: "फोटो अपलोड करा (ऐच्छिक)",
      replaceImage: "फोटो बदला",
      removeImage: "फोटो काढा",
      optionalNote: "फोटो ऐच्छिक आहे — फोटोशिवायही उत्पादन जतन व प्रकाशित करता येते.",
      productName: "उत्पादनाचे नाव",
      descEn: "इंग्रजी वर्णन (English)",
      descMr: "मराठी वर्णन",
      descHi: "हिन्दी वर्णन",
      benefitsEn: "संभाव्य फायदे (English)",
      benefitsMr: "संभाव्य फायदे (मराठी)",
      benefitsHi: "संभाव्य फायदे (हिन्दी)",
      animalCategories: "योग्य प्राणी निवडा (एक किंवा अधिक)",
      catalogueGroup: "उत्पादन गट",
      groupGeneral: "सामान्य यादी",
      groupBharda: "भरडा व पशुखाद्य",
      publishedLabel: "वेबसाइटवर प्रकाशित",
      availableLabel: "उपलब्ध म्हणून चिन्हांकित",
      sourceLinks: "संदर्भ स्रोत (केवळ प्रशासकासाठी)",
      verificationStatus: "पडताळणी स्थिती",
      signOut: "बाहेर पडा",
      viewPublic: "वेबसाइट पहा",
    },
  },
  hi: {
    nav: {
      home: "मुख्यपृष्ठ",
      animalWorld: "पशु संसार",
      catalogue: "उत्पाद सूची",
      about: "हमारे बारे में",
      gallery: "गैलरी",
      contact: "संपर्क",
      call: "कॉल",
    },
    animalWorld: {
      eyebrow: "पशु संसार",
      heading: "पशु के अनुसार सूची देखें",
      subtitle:
        "उस पशु के लिए निर्धारित पशुआहार उत्पाद देखने के लिए नीचे कोई भी श्रेणी चुनें।",
      viewAll: "सभी उत्पाद देखें",
      explore: "देखें",
      hoverHint: "सूची खोलने के लिए किसी भी पशु पर कर्सर ले जाएँ या क्लिक करें",
      browseAnimals: "पशु देखें",
      photoView: "फोटो दृश्य",
      live3dView: "3D दृश्य",
      backToMeadow: "वापस जाएँ",
    },
    catalogue: {
      eyebrow: "उत्पाद सूची",
      heading: "पशुआहार एवं पोषण",
      bhardaGroupTitle: "भर्दा एवं पशुआहार",
      bhardaGroupSubtitle: "दरदरा अनाज, खली और पशुआहार उत्पाद",
      generalGroupTitle: "अन्य उत्पाद",
      openFull: "पूरी सूची देखें",
      allPublished: "सभी प्रकाशित उत्पाद",
      available: "उपलब्ध",
      unavailable: "अनुपलब्ध",
      availableHeading: "उपलब्ध उत्पाद",
      unavailableHeading: "वर्तमान में अनुपलब्ध",
      emptyTitle: "अभी कोई उत्पाद नहीं जोड़ा गया है।",
      emptySubtitle:
        "रिटेल और थोक पशुआहार पूछताछ के लिए कृपया फोन या व्हाट्सएप पर सीधे संपर्क करें।",
      animalEmptySubtitle:
        "इस पशु श्रेणी में अभी कोई उत्पाद निर्धारित नहीं है। पूछताछ के लिए सीधे संपर्क करें।",
      viewDetails: "विवरण देखें",
      enquireWhatsapp: "व्हाट्सएप पूछताछ",
      photoPending: "फोटो अपलोड बाकी",
      pendingVerification: "विवरण सत्यापन बाकी",
      suitableAnimals: "उपयुक्त पशु",
      unassignedPending: "पशु चयन की पुष्टि बाकी",
      productCountOne: "1 उत्पाद",
      productCountMany: "उत्पाद",
      noProductsYet: "अभी कोई उत्पाद नहीं जोड़ा गया है।",
      backToCatalogue: "सूची पर वापस जाएँ",
      introduction: "उत्पाद परिचय",
      description: "विवरण",
      benefits: "संभावित लाभ",
      nutritionNotes: "पोषण विशेषताएँ",
      precautions: "खिलाते समय सावधानियाँ",
      storage: "भंडारण जानकारी",
      callForEnquiry: "पूछताछ के लिए कॉल करें",
    },
    about: {
      eyebrow: "हमारे बारे में",
      heading: "रिटेल एवं थोक पशुआहार विक्रेता",
      body1:
        "हम पेंड (खली), भूसा, चुनी, भर्दा और विभिन्न प्रकार के पशुआहार के रिटेल व थोक ग्राहकों की सेवा करते हैं।",
      body2:
        "छह पशु श्रेणियों के अनुसार उत्पाद देखें या अधिक जानकारी के लिए फोन अथवा व्हाट्सएप पर संपर्क करें।",
      learnMore: "अधिक जानें",
      contactUs: "संपर्क करें",
    },
    gallery: {
      eyebrow: "गैलरी",
      heading: "दुकान की तस्वीरें",
      subtitle: "प्रशासक द्वारा अपलोड की गई दुकान की असली तस्वीरें यहाँ दिखाई देंगी।",
      viewGallery: "गैलरी देखें",
      emptyTitle: "अभी दुकान की कोई तस्वीर नहीं जोड़ी गई है।",
      emptySubtitle:
        "प्रशासक डैशबोर्ड से फोटो अपलोड करने पर वे यहाँ दिखाई देंगी।",
    },
    contact: {
      eyebrow: "संपर्क",
      heading: "हमसे संपर्क करें",
      directPhone: "सीधा संपर्क नंबर",
      callNow: "कॉल करें",
      whatsapp: "व्हाट्सएप",
      addressHeading: "पता एवं मानचित्र",
      addressEmpty:
        "प्रशासक द्वारा पता जोड़ने पर यह यहाँ दिखेगा। दिशा-निर्देश के लिए ऊपर दिए नंबरों पर संपर्क करें।",
      openMaps: "Google Maps खोलें",
      hoursHeading: "दुकान का समय",
      hoursEmpty:
        "प्रशासक द्वारा समय देने पर यह यहाँ दिखेगा। आने से पहले कृपया कॉल करके पुष्टि करें।",
    },
    footer: {
      animalCatalogues: "पशु सूचियाँ",
      directContact: "सीधा संपर्क",
      whatsappEnquiry: "व्हाट्सएप पूछताछ",
      contactDetails: "संपर्क जानकारी",
      rights: "सर्वाधिकार सुरक्षित।",
    },
    whatsapp: {
      floatLabel: "व्हाट्सएप पर पूछताछ करें",
      generalMessage: (biz) =>
        `नमस्ते ${biz}, मुझे आपके पशुआहार उत्पादों की जानकारी चाहिए। कृपया अधिक विवरण भेजें।`,
      productMessage: (biz, product, animal) =>
        animal
          ? `नमस्ते ${biz}, मुझे ${product} (${animal}) के बारे में अधिक जानकारी चाहिए।`
          : `नमस्ते ${biz}, मुझे ${product} के बारे में अधिक जानकारी चाहिए।`,
      animalMessage: (biz, animal) =>
        `नमस्ते ${biz}, मुझे ${animal} के लिए पशुआहार उत्पादों की जानकारी चाहिए।`,
    },
    admin: {
      overview: "सारांश",
      products: "उत्पाद",
      categories: "श्रेणियाँ",
      gallery: "फोटो और गैलरी",
      contact: "संपर्क जानकारी",
      security: "सुरक्षा",
      addProduct: "उत्पाद जोड़ें",
      editProduct: "उत्पाद संपादित करें",
      saveProduct: "उत्पाद सहेजें",
      updateProduct: "बदलाव सहेजें",
      cancel: "रद्द करें",
      delete: "हटाएँ",
      edit: "संपादित करें",
      publish: "प्रकाशित करें",
      unpublish: "अप्रकाशित करें",
      markAvailable: "उपलब्ध करें",
      markUnavailable: "अनुपलब्ध करें",
      uploadImageOptional: "फोटो अपलोड करें (वैकल्पिक)",
      replaceImage: "फोटो बदलें",
      removeImage: "फोटो हटाएँ",
      optionalNote: "फोटो वैकल्पिक है — बिना फोटो के भी उत्पाद सहेजा और प्रकाशित किया जा सकता है।",
      productName: "उत्पाद का नाम",
      descEn: "अंग्रेज़ी विवरण (English)",
      descMr: "मराठी विवरण (मराठी)",
      descHi: "हिन्दी विवरण",
      benefitsEn: "संभावित लाभ (English)",
      benefitsMr: "संभावित लाभ (मराठी)",
      benefitsHi: "संभावित लाभ (हिन्दी)",
      animalCategories: "उपयुक्त पशु चुनें (एक या अधिक)",
      catalogueGroup: "उत्पाद समूह",
      groupGeneral: "सामान्य सूची",
      groupBharda: "भर्दा एवं पशुआहार",
      publishedLabel: "वेबसाइट पर प्रकाशित",
      availableLabel: "उपलब्ध के रूप में चिह्नित",
      sourceLinks: "संदर्भ स्रोत (केवल प्रशासक के लिए)",
      verificationStatus: "सत्यापन स्थिति",
      signOut: "लॉग आउट",
      viewPublic: "वेबसाइट देखें",
    },
  },
};

export function pickLocalizedText(
  lang: Lang,
  en: string,
  mr?: string,
  hi?: string,
): string {
  if (lang === "mr" && mr?.trim()) return mr;
  if (lang === "hi" && hi?.trim()) return hi;
  return en;
}
