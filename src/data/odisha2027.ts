import type { SymbolName } from '../theme/holiday';

// Government of Odisha, Revenue & Disaster Management Department, 30 October 2026.
// State office calendar, Annexures I, II and III (29 general, 4 optional and
// 11 weekend dates). The 44 dates yield 49 entries after splitting occasions.
// https://odisharevenuelaws.com/wp-content/uploads/2026/11/rdm-notification-44039-30-10-2026-holidays-2027.pdf#page=3
// https://odishacalendar.com/wp-content/uploads/2026/10/Odisha-Govt-Holidays-2027-Combined.pdf#page=1
// Moon-sighting observances use the notified dates and may be revised locally.
// English and Odia names use familiar local equivalents such as Pana Sankranti
// for Maha Vishuva Sankranti and Kartik Purnima for Rahas Purnima.
export const odisha2027: [string, string, string, SymbolName][] = [
  ['01-14', 'Makar Sankranti', 'ମକର ସଂକ୍ରାନ୍ତି', 'harvest'],
  ['01-15', 'Guru Gobind Singh Jayanti', 'ଗୁରୁ ଗୋବିନ୍ଦ ସିଂହ ଜୟନ୍ତୀ', 'peace'],
  ['01-23', 'Netaji Subhas Chandra Bose Jayanti', 'ନେତାଜୀ ସୁଭାଷ ଚନ୍ଦ୍ର ବୋଷ ଜୟନ୍ତୀ', 'flag'],
  ['01-23', 'Veer Surendra Sai Jayanti', 'ବୀର ସୁରେନ୍ଦ୍ର ସାଏ ଜୟନ୍ତୀ', 'memory'],
  ['01-26', 'Republic Day', 'ଗଣତନ୍ତ୍ର ଦିବସ', 'flag'],
  ['02-11', 'Basanta Panchami', 'ବସନ୍ତ ପଞ୍ଚମୀ', 'book'],
  ['03-06', 'Maha Shivaratri', 'ମହାଶିବରାତ୍ରି', 'lamp'],
  ['03-07', 'Shab-e-Qadr', 'ଶବ୍-ଏ-କଦର', 'moon'],
  ['03-10', 'Eid al-Fitr', 'ଇଦ୍-ଉଲ୍-ଫିତର', 'moon'],
  ['03-22', 'Dola Purnima', 'ଦୋଳ ପୂର୍ଣ୍ଣିମା', 'lotus'],
  ['03-23', 'Holi', 'ହୋଲି', 'star'],
  ['03-26', 'Good Friday', 'ଗୁଡ୍ ଫ୍ରାଇଡେ', 'memory'],
  ['03-27', 'Easter Saturday', 'ଇଷ୍ଟର ଶନିବାର', 'peace'],
  ['04-01', 'Utkal Divas', 'ଉତ୍କଳ ଦିବସ', 'chariot'],
  ['04-14', 'Pana Sankranti', 'ପଣା ସଂକ୍ରାନ୍ତି', 'harvest'],
  ['04-14', 'Ambedkar Jayanti', 'ଆମ୍ବେଦକର ଜୟନ୍ତୀ', 'book'],
  ['04-15', 'Ram Navami', 'ରାମ ନବମୀ', 'lamp'],
  ['05-17', 'Eid al-Adha', 'ଇଦ୍-ଉଲ୍-ଜୁହା', 'moon'],
  ['05-20', 'Buddha Jayanti', 'ବୁଦ୍ଧ ଜୟନ୍ତୀ', 'peace'],
  ['05-20', 'Vaishakha Purnima', 'ବୈଶାଖ ପୂର୍ଣ୍ଣିମା', 'moon'],
  ['05-20', 'Pandit Raghunath Murmu Jayanti', 'ପଣ୍ଡିତ ରଘୁନାଥ ମୁର୍ମୁ ଜୟନ୍ତୀ', 'book'],
  ['05-22', 'Raja Ram Mohan Roy Jayanti', 'ରାଜା ରାମମୋହନ ରାୟ ଜୟନ୍ତୀ', 'book'],
  ['06-04', 'Savitri Amavasya', 'ସାବିତ୍ରୀ ଅମାବାସ୍ୟା', 'heart'],
  ['06-14', 'Pahili Raja', 'ପହିଲି ରଜ', 'tree'],
  ['06-15', 'Raja Sankranti', 'ରଜ ସଂକ୍ରାନ୍ତି', 'tree'],
  ['06-16', 'Muharram', 'ମହରମ୍', 'memory'],
  ['07-05', 'Ratha Yatra', 'ରଥଯାତ୍ରା', 'chariot'],
  ['07-13', 'Bahuda Yatra', 'ବାହୁଡ଼ା ଯାତ୍ରା', 'chariot'],
  ['08-15', 'Independence Day', 'ସ୍ୱାଧୀନତା ଦିବସ', 'flag'],
  ['08-15', 'Eid-e-Milad', 'ଇଦ୍-ଏ-ମିଲାଦ', 'moon'],
  ['08-17', 'Jhulan Purnima', 'ଝୁଲଣ ପୂର୍ଣ୍ଣିମା', 'moon'],
  ['08-20', 'Brahmo Samaj Foundation Day', 'ବ୍ରାହ୍ମ ସମାଜ ପ୍ରତିଷ୍ଠା ଦିବସ', 'peace'],
  ['08-24', 'Janmashtami', 'ଜନ୍ମାଷ୍ଟମୀ', 'lotus'],
  ['09-04', 'Ganesh Puja', 'ଗଣେଶ ପୂଜା', 'lotus'],
  ['09-05', 'Nuakhai', 'ନୂଆଖାଇ', 'harvest'],
  // Calendar only. Annexure I gives a day off after the festival on 5 September.
  ['09-06', 'Day following Nuakhai', 'ନୂଆଖାଇ ପରଦିନ', 'harvest'],
  ['09-30', 'Mahalaya', 'ମହାଳୟା', 'memory'],
  ['10-02', 'Gandhi Jayanti', 'ଗାନ୍ଧୀ ଜୟନ୍ତୀ', 'peace'],
  ['10-06', 'Maha Saptami', 'ମହାସପ୍ତମୀ', 'lotus'],
  ['10-07', 'Maha Ashtami', 'ମହାଷ୍ଟମୀ', 'lamp'],
  ['10-08', 'Maha Navami', 'ମହାନବମୀ', 'lotus'],
  ['10-10', 'Vijaya Dashami', 'ବିଜୟା ଦଶମୀ', 'lamp'],
  ['10-15', 'Kumar Purnima', 'କୁମାର ପୂର୍ଣ୍ଣିମା', 'moon'],
  ['10-29', 'Diwali', 'ଦୀପାବଳି', 'lamp'],
  ['11-07', 'Anla Navami', 'ଅଁଳା ନବମୀ', 'tree'],
  ['11-14', 'Kartik Purnima', 'କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା', 'moon'],
  ['11-21', 'Prathamastami', 'ପ୍ରଥମାଷ୍ଟମୀ', 'gift'],
  ['12-24', 'Christmas Eve', 'ବଡ଼ଦିନ ପୂର୍ବସନ୍ଧ୍ୟା', 'star'],
  ['12-25', 'Christmas', 'ବଡ଼ଦିନ', 'gift'],
];
