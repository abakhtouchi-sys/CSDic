const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../database/dictionary.json');

console.log('Seeding database with sample data...');

// Load current database
let db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));

// Sample appendixes
const appendixes = [
  { APPENDIXID: 1, ENGLISHAPPENDIX: 'Information Technology', FRENCHAPPENDIX: 'Technologies de l\'information', ARABICAPPENDIX: 'تقنية المعلومات', APPENDIXORDER: 1 },
  { APPENDIXID: 2, ENGLISHAPPENDIX: 'Legal Terms', FRENCHAPPENDIX: 'Termes juridiques', ARABICAPPENDIX: 'مصطلحات قانونية', APPENDIXORDER: 2 },
  { APPENDIXID: 3, ENGLISHAPPENDIX: 'Medical Terms', FRENCHAPPENDIX: 'Termes médicaux', ARABICAPPENDIX: 'مصطلحات طبية', APPENDIXORDER: 3 },
];

db.appendixes = appendixes;
db.meta.lastAppendixId = 3;

// Sample terms
const terms = [
  { TERMID: 1, ENGLISH: 'Database', FRENCH: 'Base de données', ARABIC: 'قاعدة بيانات', ENGLISHDEFINITION: 'An organized collection of structured information or data.', FRENCHDEFINITION: 'Une collection organisée d\'informations structurées.', ARABICDEFINITION: 'مجموعة منظمة من المعلومات المهيكلة.', ENGLISHACRONYM: 'DB', FRENCHACRONYM: 'BD', APPENDIXID: 1 },
  { TERMID: 2, ENGLISH: 'Algorithm', FRENCH: 'Algorithme', ARABIC: 'خوارزمية', ENGLISHDEFINITION: 'A step-by-step procedure for solving a problem.', FRENCHDEFINITION: 'Une procédure étape par étape pour résoudre un problème.', ARABICDEFINITION: 'إجراء تدريجي لحل مشكلة.', APPENDIXID: 1 },
  { TERMID: 3, ENGLISH: 'Application', FRENCH: 'Application', ARABIC: 'تطبيق', ENGLISHDEFINITION: 'A computer program designed to perform specific tasks.', FRENCHDEFINITION: 'Un programme conçu pour effectuer des tâches spécifiques.', ARABICDEFINITION: 'برنامج مصمم لأداء مهام محددة.', ENGLISHACRONYM: 'App', APPENDIXID: 1 },
  { TERMID: 4, ENGLISH: 'Browser', FRENCH: 'Navigateur', ARABIC: 'متصفح', ENGLISHDEFINITION: 'Software used to access information on the Web.', FRENCHDEFINITION: 'Logiciel pour accéder aux informations sur le Web.', ARABICDEFINITION: 'برنامج للوصول إلى المعلومات على الويب.', APPENDIXID: 1 },
  { TERMID: 5, ENGLISH: 'Cloud Computing', FRENCH: 'Informatique en nuage', ARABIC: 'الحوسبة السحابية', ENGLISHDEFINITION: 'Delivery of computing services over the internet.', FRENCHDEFINITION: 'Fourniture de services informatiques via Internet.', ARABICDEFINITION: 'تقديم خدمات الحوسبة عبر الإنترنت.', APPENDIXID: 1 },
  { TERMID: 6, ENGLISH: 'Contract', FRENCH: 'Contrat', ARABIC: 'عقد', ENGLISHDEFINITION: 'A legally binding agreement between parties.', FRENCHDEFINITION: 'Un accord juridiquement contraignant.', ARABICDEFINITION: 'اتفاق ملزم قانونياً.', APPENDIXID: 2 },
  { TERMID: 7, ENGLISH: 'Defendant', FRENCH: 'Défendeur', ARABIC: 'المدعى عليه', ENGLISHDEFINITION: 'A person accused in a court of law.', FRENCHDEFINITION: 'Une personne accusée devant un tribunal.', ARABICDEFINITION: 'شخص متهم أمام محكمة.', APPENDIXID: 2 },
  { TERMID: 8, ENGLISH: 'Evidence', FRENCH: 'Preuve', ARABIC: 'دليل', ENGLISHDEFINITION: 'Information to support or prove a fact.', FRENCHDEFINITION: 'Information pour soutenir un fait.', ARABICDEFINITION: 'معلومات لدعم حقيقة.', APPENDIXID: 2 },
  { TERMID: 9, ENGLISH: 'Diagnosis', FRENCH: 'Diagnostic', ARABIC: 'تشخيص', ENGLISHDEFINITION: 'Identification of an illness by examination.', FRENCHDEFINITION: 'Identification d\'une maladie par examen.', ARABICDEFINITION: 'تحديد المرض عن طريق الفحص.', APPENDIXID: 3 },
  { TERMID: 10, ENGLISH: 'Symptom', FRENCH: 'Symptôme', ARABIC: 'عرض', ENGLISHDEFINITION: 'A feature indicating a condition or disease.', FRENCHDEFINITION: 'Une caractéristique indiquant une maladie.', ARABICDEFINITION: 'سمة تشير إلى حالة أو مرض.', APPENDIXID: 3 },
  { TERMID: 11, ENGLISH: 'Computer', FRENCH: 'Ordinateur', ARABIC: 'حاسوب', ENGLISHDEFINITION: 'An electronic device that processes data.', FRENCHDEFINITION: 'Un appareil électronique qui traite les données.', ARABICDEFINITION: 'جهاز إلكتروني يعالج البيانات.', ENGLISHACRONYM: 'PC', APPENDIXID: 0 },
  { TERMID: 12, ENGLISH: 'Internet', FRENCH: 'Internet', ARABIC: 'الإنترنت', ENGLISHDEFINITION: 'A global network connecting millions of computers.', FRENCHDEFINITION: 'Un réseau mondial connectant des millions d\'ordinateurs.', ARABICDEFINITION: 'شبكة عالمية تربط ملايين الحواسيب.', APPENDIXID: 0 },
  { TERMID: 13, ENGLISH: 'Software', FRENCH: 'Logiciel', ARABIC: 'برمجيات', ENGLISHDEFINITION: 'Programs used by a computer.', FRENCHDEFINITION: 'Programmes utilisés par un ordinateur.', ARABICDEFINITION: 'البرامج المستخدمة بواسطة الحاسوب.', ENGLISHACRONYM: 'SW', APPENDIXID: 0 },
  { TERMID: 14, ENGLISH: 'Hardware', FRENCH: 'Matériel', ARABIC: 'عتاد', ENGLISHDEFINITION: 'The physical components of a computer.', FRENCHDEFINITION: 'Les composants physiques d\'un ordinateur.', ARABICDEFINITION: 'المكونات المادية للحاسوب.', ENGLISHACRONYM: 'HW', APPENDIXID: 0 },
  { TERMID: 15, ENGLISH: 'Network', FRENCH: 'Réseau', ARABIC: 'شبكة', ENGLISHDEFINITION: 'Interconnected computers and devices.', FRENCHDEFINITION: 'Ordinateurs et appareils interconnectés.', ARABICDEFINITION: 'حواسيب وأجهزة مترابطة.', APPENDIXID: 0 },
];

db.terms = terms;
db.meta.lastTermId = 15;

// Add some relations
db.relations = [
  { TERMRELID: 1, FROMTERMID: 1, TOTERMID: 2, RELATIONTYPE: 'SEE_ALSO' },
  { FROMTERMID: 3, TOTERMID: 13, RELATIONTYPE: 'COMPARE_TO' },
  { FROMTERMID: 11, TOTERMID: 14, RELATIONTYPE: 'SUPER_TOPIC_OF' },
];
db.meta.lastRelationId = 3;

// Save
fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

console.log('');
console.log('✅ Database seeded successfully!');
console.log('');
console.log('Added:');
console.log('  - ' + appendixes.length + ' appendixes');
console.log('  - ' + terms.length + ' terms');
console.log('  - ' + db.relations.length + ' relations');
console.log('');
