import type { SymbolName } from '../theme/holiday';

// Recurring observances for the community, distinct from office closures.
// International dates: https://www.timeanddate.com/holidays/un/2027
// The two family Sundays follow the common Indian convention.
export function communityDays(year: number): [string,string,string,SymbolName,string,string][] {
  const sunday = (month:number, nth:number) =>
    String(1+(7-new Date(year,month-1,1).getDay())%7+7*(nth-1)).padStart(2,'0');
  return [
    ['01-12','National Youth Day','ଜାତୀୟ ଯୁବ ଦିବସ','star','May young voices shape the future of our community.','ଯୁବପିଢ଼ିର ଚିନ୍ତାଧାରା ଆମ ସମାଜର ଭବିଷ୍ୟତ ଗଢ଼ୁ।'],
    ['01-24','International Day of Education','ଆନ୍ତର୍ଜାତୀୟ ଶିକ୍ଷା ଦିବସ','book','May every child have a place to learn and grow.','ପ୍ରତି ଶିଶୁକୁ ପଢ଼ିବା ଓ ଆଗକୁ ବଢ଼ିବାର ସୁଯୋଗ ମିଳୁ।'],
    ['01-30','Martyrs’ Day','ଶହୀଦ ଦିବସ','memory','We honour those who gave their lives for India.','ଦେଶ ପାଇଁ ପ୍ରାଣ ଦେଇଥିବା ଶହୀଦମାନଙ୍କୁ ଶ୍ରଦ୍ଧାଞ୍ଜଳି।'],
    ['02-14','Valentine’s Day','ଭାଲେଣ୍ଟାଇନ୍ ଦିବସ','heart','May love and kindness fill your home.','ଆପଣଙ୍କ ଘର ସ୍ନେହ ଓ ଭଲପାଇବାରେ ଭରିଯାଉ।'],
    ['02-21','International Mother Language Day','ଆନ୍ତର୍ଜାତୀୟ ମାତୃଭାଷା ଦିବସ','book','Share a favourite story in your mother tongue today.','ଆଜି ନିଜ ମାତୃଭାଷାରେ ଏକ ପ୍ରିୟ ଗପ ଶୁଣାନ୍ତୁ।'],
    ['02-28','National Science Day','ଜାତୀୟ ବିଜ୍ଞାନ ଦିବସ','globe','May curiosity lead us to new discoveries.','ଜିଜ୍ଞାସା ଆମକୁ ନୂଆ ଆବିଷ୍କାରର ପଥ ଦେଖାଉ।'],
    ['03-03','World Wildlife Day','ବିଶ୍ୱ ବନ୍ୟପ୍ରାଣୀ ଦିବସ','tree','Let us protect wildlife and the places it calls home.','ଆସନ୍ତୁ ବନ୍ୟପ୍ରାଣୀ ଓ ସେମାନଙ୍କ ବାସସ୍ଥାନକୁ ସୁରକ୍ଷା ଦେବା।'],
    ['03-08','International Women’s Day','ଆନ୍ତର୍ଜାତୀୟ ମହିଳା ଦିବସ','star','We celebrate the women who lead, teach and inspire us.','ଆମକୁ ପଥ ଦେଖାଉଥିବା ଓ ପ୍ରେରଣା ଦେଉଥିବା ମହିଳାଙ୍କୁ ସମ୍ମାନ।'],
    ['03-20','International Day of Happiness','ଆନ୍ତର୍ଜାତୀୟ ଖୁସି ଦିବସ','gift','Share a smile with someone today.','ଆଜି କାହା ମୁହଁରେ ହସ ଫୁଟାନ୍ତୁ।'],
    ['03-21','International Day of Forests','ଆନ୍ତର୍ଜାତୀୟ ଜଙ୍ଗଲ ଦିବସ','tree','May our forests thrive for generations to come.','ଆମ ଜଙ୍ଗଲ ଆଗାମୀ ପିଢ଼ି ପାଇଁ ସବୁଜ ରହୁ।'],
    ['03-22','World Water Day','ବିଶ୍ୱ ଜଳ ଦିବସ','globe','Every drop matters. Let us keep our rivers clean.','ପ୍ରତି ବୁନ୍ଦା ଅମୂଲ୍ୟ। ଆସନ୍ତୁ ଆମ ନଦୀକୁ ସଫା ରଖିବା।'],
    ['04-07','World Health Day','ବିଶ୍ୱ ସ୍ୱାସ୍ଥ୍ୟ ଦିବସ','heart','Wishing good health and care for every family.','ସବୁ ପରିବାରର ସୁସ୍ଥ ଜୀବନ କାମନା କରୁଛୁ।'],
    ['04-22','Earth Day','ପୃଥିବୀ ଦିବସ','globe','Let us leave a greener Earth for our children.','ଆମ ପିଲାଙ୍କ ପାଇଁ ସବୁଜ ପୃଥିବୀ ଗଢ଼ିବା।'],
    ['04-23','World Book and Copyright Day','ବିଶ୍ୱ ପୁସ୍ତକ ଓ କପିରାଇଟ୍ ଦିବସ','book','Share a book you love and celebrate its author.','ପ୍ରିୟ ବହିଟିଏ ସାଙ୍ଗକୁ ଦିଅନ୍ତୁ ଓ ଲେଖକଙ୍କୁ ମନେ ପକାନ୍ତୁ।'],
    ['05-01','Labour Day','ଶ୍ରମିକ ଦିବସ','star','We honour the work that sustains our community.','ଆମ ସମାଜ ଗଢ଼ୁଥିବା ଶ୍ରମିକ ଭାଇଭଉଣୀଙ୍କୁ ସମ୍ମାନ।'],
    ['05-'+sunday(5,2),'Mother’s Day','ମାତୃ ଦିବସ','heart','With gratitude for the love and care of mothers everywhere.','ମାଆଙ୍କ ସ୍ନେହ ଓ ଯତ୍ନ ପାଇଁ ହୃଦୟରୁ କୃତଜ୍ଞତା।'],
    ['05-15','International Day of Families','ଆନ୍ତର୍ଜାତୀୟ ପରିବାର ଦିବସ','heart','May time together bring your family closer.','ସାଥିରେ କଟାଇଥିବା ସମୟ ପରିବାରର ବନ୍ଧନ ଦୃଢ଼ କରୁ।'],
    ['06-05','World Environment Day','ବିଶ୍ୱ ପରିବେଶ ଦିବସ','tree','Plant a sapling and help it grow.','ଚାରାଟିଏ ଲଗାଇ ତାହାର ଯତ୍ନ ନିଅନ୍ତୁ।'],
    ['06-08','World Oceans Day','ବିଶ୍ୱ ମହାସାଗର ଦିବସ','globe','Let us keep our coasts and oceans free of plastic.','ଆମ ଉପକୂଳ ଓ ସମୁଦ୍ରକୁ ପ୍ଲାଷ୍ଟିକ୍‌ମୁକ୍ତ ରଖିବା।'],
    ['06-14','World Blood Donor Day','ବିଶ୍ୱ ରକ୍ତଦାତା ଦିବସ','heart','Thank you to everyone who gives blood to save lives.','ଜୀବନ ବଞ୍ଚାଉଥିବା ପ୍ରତ୍ୟେକ ରକ୍ତଦାତାଙ୍କୁ ଧନ୍ୟବାଦ।'],
    ['06-'+sunday(6,3),'Father’s Day','ପିତୃ ଦିବସ','heart','With gratitude for the guidance and care of fathers.','ବାପାଙ୍କ ଯତ୍ନ ଓ ମାର୍ଗଦର୍ଶନ ପାଇଁ ହୃଦୟରୁ କୃତଜ୍ଞତା।'],
    ['06-21','International Day of Yoga','ଆନ୍ତର୍ଜାତୀୟ ଯୋଗ ଦିବସ','lotus','May you find stillness and balance today.','ଆଜି ଆପଣଙ୍କ ମନରେ ଶାନ୍ତି ଓ ସନ୍ତୁଳନ ଭରିଯାଉ।'],
    ['07-30','International Day of Friendship','ଆନ୍ତର୍ଜାତୀୟ ବନ୍ଧୁତା ଦିବସ','heart','Reach out to a friend you miss today.','ଆଜି ମନେ ପଡ଼ୁଥିବା ଜଣେ ବନ୍ଧୁଙ୍କ ସହ କଥା ହୁଅନ୍ତୁ।'],
    ['08-12','International Youth Day','ଆନ୍ତର୍ଜାତୀୟ ଯୁବ ଦିବସ','star','May every young person have the chance to lead.','ପ୍ରତି ଯୁବକ ଓ ଯୁବତୀଙ୍କୁ ନେତୃତ୍ୱର ସୁଯୋଗ ମିଳୁ।'],
    ['08-19','World Humanitarian Day','ବିଶ୍ୱ ମାନବିକତା ଦିବସ','heart','We thank those who stand beside people in crisis.','ବିପଦରେ ଲୋକଙ୍କ ପାଖରେ ଠିଆ ହେଉଥିବା ସମସ୍ତଙ୍କୁ ଧନ୍ୟବାଦ।'],
    ['09-05','Teachers’ Day','ଗୁରୁ ଦିବସ','book','Our gratitude to the teachers who shaped our lives.','ଆମ ଜୀବନ ଗଢ଼ିଥିବା ଗୁରୁଜନଙ୍କୁ ପ୍ରଣାମ।'],
    ['09-08','International Literacy Day','ଆନ୍ତର୍ଜାତୀୟ ସାକ୍ଷରତା ଦିବସ','book','May everyone have the opportunity to read and write.','ସମସ୍ତଙ୍କୁ ପଢ଼ିବା ଓ ଲେଖିବାର ସୁଯୋଗ ମିଳୁ।'],
    ['09-21','International Day of Peace','ଆନ୍ତର୍ଜାତୀୟ ଶାନ୍ତି ଦିବସ','peace','May peace begin in our homes and reach every community.','ଆମ ଘରୁ ଶାନ୍ତିର ଆରମ୍ଭ ହୋଇ ସବୁ ସମାଜରେ ବ୍ୟାପିଯାଉ।'],
    ['09-27','World Tourism Day','ବିଶ୍ୱ ପର୍ଯ୍ୟଟନ ଦିବସ','globe','Discover Odisha’s heritage and travel with care.','ଓଡ଼ିଶାର ଐତିହ୍ୟକୁ ଚିହ୍ନନ୍ତୁ ଓ ଦାୟିତ୍ୱର ସହ ବୁଲନ୍ତୁ।'],
    ['10-01','International Day of Older Persons','ଆନ୍ତର୍ଜାତୀୟ ବୟୋଜ୍ୟେଷ୍ଠ ଦିବସ','heart','Let us listen to the stories and wisdom of our elders.','ଆମ ବୟୋଜ୍ୟେଷ୍ଠଙ୍କ କଥା ଶୁଣି ଅନୁଭବରୁ ଶିଖିବା।'],
    ['10-02','International Day of Non-Violence','ଆନ୍ତର୍ଜାତୀୟ ଅହିଂସା ଦିବସ','peace','May we choose dialogue and kindness in disagreement.','ମତଭେଦ ହେଲେ ଆଲୋଚନା ଓ ସଦ୍‌ଭାବକୁ ବାଛିବା।'],
    ['10-05','World Teachers’ Day','ବିଶ୍ୱ ଶିକ୍ଷକ ଦିବସ','book','We celebrate educators who make learning possible for all.','ସମସ୍ତଙ୍କ ପାଖରେ ଶିକ୍ଷା ପହଞ୍ଚାଉଥିବା ଶିକ୍ଷକଙ୍କୁ ସମ୍ମାନ।'],
    ['10-10','World Mental Health Day','ବିଶ୍ୱ ମାନସିକ ସ୍ୱାସ୍ଥ୍ୟ ଦିବସ','heart','Make time to listen without judging.','ଆଜି ସମୟ ଦେଇ କାହାର ମନକଥା ଶୁଣନ୍ତୁ।'],
    ['10-16','World Food Day','ବିଶ୍ୱ ଖାଦ୍ୟ ଦିବସ','harvest','Let us value every meal and waste less food.','ଆସନ୍ତୁ ଅନ୍ନର ମୂଲ୍ୟ ବୁଝି ଖାଦ୍ୟ ଅପଚୟ ରୋକିବା।'],
    ['10-24','United Nations Day','ମିଳିତ ଜାତିସଂଘ ଦିବସ','globe','May nations work together for lasting peace.','ସ୍ଥାୟୀ ଶାନ୍ତି ପାଇଁ ସବୁ ଦେଶ ଏକାଠି କାମ କରନ୍ତୁ।'],
    ['11-14','Children’s Day','ଶିଶୁ ଦିବସ','gift','May every child grow up safe, loved and free to dream.','ପ୍ରତି ଶିଶୁ ସୁରକ୍ଷା ଓ ସ୍ନେହ ମଧ୍ୟରେ ସ୍ୱପ୍ନ ଦେଖୁ।'],
    ['11-20','World Children’s Day','ବିଶ୍ୱ ଶିଶୁ ଦିବସ','gift','Let us listen to children and protect their rights.','ଶିଶୁଙ୍କ କଥା ଶୁଣିବା ଓ ସେମାନଙ୍କ ଅଧିକାର ରକ୍ଷା କରିବା।'],
    ['11-26','Constitution Day','ସମ୍ବିଧାନ ଦିବସ','flag','Let us uphold justice, liberty, equality and fraternity.','ନ୍ୟାୟ, ସ୍ୱାଧୀନତା, ସମାନତା ଓ ଭାଇଚାରା ବଜାୟ ରଖିବା।'],
    ['12-01','World AIDS Day','ବିଶ୍ୱ ଏଡ୍‌ସ ଦିବସ','heart','Let us offer support without stigma or discrimination.','ଭେଦଭାବ ଛାଡ଼ି ସହାୟତାର ହାତ ବଢ଼ାଇବା।'],
    ['12-03','International Day of Persons with Disabilities','ଆନ୍ତର୍ଜାତୀୟ ଦିବ୍ୟାଙ୍ଗ ଦିବସ','globe','Let us remove barriers so everyone can take part.','ସମସ୍ତଙ୍କ ଅଂଶଗ୍ରହଣ ପାଇଁ ଆମେ ବାଧା ଦୂର କରିବା।'],
    ['12-05','International Volunteer Day','ଆନ୍ତର୍ଜାତୀୟ ସ୍ୱେଚ୍ଛାସେବୀ ଦିବସ','heart','Thank you for giving your time to others.','ଅନ୍ୟଙ୍କ ପାଇଁ ନିଜ ସମୟ ଦେଉଥିବା ସମସ୍ତଙ୍କୁ ଧନ୍ୟବାଦ।'],
    ['12-10','Human Rights Day','ମାନବ ଅଧିକାର ଦିବସ','peace','May every person be treated with dignity and respect.','ପ୍ରତି ମଣିଷଙ୍କୁ ମର୍ଯ୍ୟାଦା ଓ ସମ୍ମାନ ମିଳୁ।'],
  ];
}
