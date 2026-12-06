const chai = require('chai');
const Translator = require('../components/translator');

const expect = chai.expect;
const translator = new Translator();

suite('Unit Tests', () => {
  test('Translate Mangoes are my favorite fruit. to British English', () => {
    const result = translator.translate('Mangoes are my favorite fruit.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">favourite</span>');
  });

  test('Translate I ate yogurt for breakfast. to British English', () => {
    const result = translator.translate('I ate yogurt for breakfast.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">yoghurt</span>');
  });

  test('Translate We had a party at my friend\'s condo. to British English', () => {
    const result = translator.translate("We had a party at my friend's condo.", 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">flat</span>');
  });

  test('Translate Can you toss this in the trashcan for me? to British English', () => {
    const result = translator.translate('Can you toss this in the trashcan for me?', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">rubbish bin</span>');
  });

  test('Translate The parking lot was full. to British English', () => {
    const result = translator.translate('The parking lot was full.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">car park</span>');
  });

  test('Translate Like a high tech Rube Goldberg machine. to British English', () => {
    const result = translator.translate('Like a high tech Rube Goldberg machine.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">hi-tech</span>');
  });

  test('Translate To play hooky means to skip class or work. to British English', () => {
    const result = translator.translate('To play hooky means to skip class or work.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">bunk off</span>');
  });

  test('Translate No Mr. Bond, I expect you to die. to British English', () => {
    const result = translator.translate('No Mr. Bond, I expect you to die.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">Mr</span>');
  });

  test('Translate Dr. Grosh will see you now. to British English', () => {
    const result = translator.translate('Dr. Grosh will see you now.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">Dr</span>');
  });

  test('Translate Lunch is at 12:15 today. to British English', () => {
    const result = translator.translate('Lunch is at 12:15 today.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">12.15</span>');
  });

  test('Translate We watched the footie match for a while. to American English', () => {
    const result = translator.translate('We watched the footie match for a while.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">soccer</span>');
  });

  test('Translate Paracetamol takes up to an hour to work. to American English', () => {
    const result = translator.translate('Paracetamol takes up to an hour to work.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">acetaminophen</span>');
  });

  test('Translate First, caramelise the onions. to American English', () => {
    const result = translator.translate('First, caramelise the onions.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">caramelize</span>');
  });

  test('Translate I spent the bank holiday at the funfair. to American English', () => {
    const result = translator.translate('I spent the bank holiday at the funfair.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">carnival</span>');
  });

  test('Translate I had a bicky then went to the chippy. to American English', () => {
    const result = translator.translate('I had a bicky then went to the chippy.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">cookie</span>');
    expect(result.translation).to.include('<span class="highlight">fish and chips shop</span>');
  });

  test('Translate I\'ve just got bits and bobs in my bum bag. to American English', () => {
    const result = translator.translate("I've just got bits and bobs in my bum bag.", 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">odds and ends</span>');
    expect(result.translation).to.include('<span class="highlight">fanny pack</span>');
  });

  test('Translate The car boot sale at Boxted Airfield was called off. to American English', () => {
    const result = translator.translate('The car boot sale at Boxted Airfield was called off.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">yard sale</span>');
  });

  test('Translate Have you met Mrs Kalyani? to American English', () => {
    const result = translator.translate('Have you met Mrs Kalyani?', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">Mrs.</span>');
  });

  test('Translate Prof Joyner of King\'s College, London. to American English', () => {
    const result = translator.translate("Prof Joyner of King's College, London.", 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">Prof.</span>');
  });

  test('Translate Tea time is usually around 4 or 4.30. to American English', () => {
    const result = translator.translate('Tea time is usually around 4 or 4.30.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">4:30</span>');
  });

  test('Highlight translation in Mangoes are my favorite fruit.', () => {
    const result = translator.translate('Mangoes are my favorite fruit.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">');
    expect(result.translation).to.include('</span>');
  });

  test('Highlight translation in I ate yogurt for breakfast.', () => {
    const result = translator.translate('I ate yogurt for breakfast.', 'american-to-british');
    expect(result.translation).to.include('<span class="highlight">');
    expect(result.translation).to.include('</span>');
  });

  test('Highlight translation in We watched the footie match for a while.', () => {
    const result = translator.translate('We watched the footie match for a while.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">');
    expect(result.translation).to.include('</span>');
  });

  test('Highlight translation in Paracetamol takes up to an hour to work.', () => {
    const result = translator.translate('Paracetamol takes up to an hour to work.', 'british-to-american');
    expect(result.translation).to.include('<span class="highlight">');
    expect(result.translation).to.include('</span>');
  });
});
