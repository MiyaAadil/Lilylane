const assets = import.meta.glob('../images/*.{jpeg,jpg,png,mov}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const productAssets = import.meta.glob('./assets/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function asset(startsWith) {
  const match = Object.entries({ ...assets, ...productAssets }).find(([path]) =>
    path.split('/').pop().startsWith(startsWith),
  );
  return match?.[1] ?? '';
}

export const defaultProducts = [
  { id: 'jellyfish-keychain', name: 'Jellyfish Keychain', image: asset('jellyfish 250.jpg'), price: 300, oldPrice: 500 },
  { id: 'buttercup-top', name: 'Buttercup Top', image: asset('Buttercup top'), price: 900, oldPrice: 1200 },
  { id: 'cherry-fall', name: 'Cherry Fall', image: asset('red clip.jpeg'), price: 200, oldPrice: 400 },
  { id: 'baby-bloom-dress', name: 'Baby Bloom Dress', image: asset('Baby bloom dress'), price: 2200 },
  { id: 'baby-blue-jellyfish', name: 'Baby Blue Jellyfish', image: asset('Bbay blue jellyfish'), price: 250 },
  { id: 'brown-bow-cardigan', name: 'Brown Bow Cardigan', image: asset('bow cardigan-Brown'), price: 3600 },
  { id: 'button-bag', name: 'Button Bag', image: asset('button bag'), price: 1000 },
  { id: 'cherry-beige-purse', name: 'Cherry Beige Purse', image: asset('cherry beige purse'), price: 400 },
  { id: 'blue-feather-dream-catcher', name: 'White Dream Catcher with Blue Feather', image: asset('dream catcher white'), price: 300 },
  { id: 'black-dreamcatcher', name: 'Black Dreamcatcher', image: asset('dreamcatcher black'), price: 300 },
  { id: 'flower-bouquet-keychain', name: 'Flower Bouquet Keychain', image: asset('flower bouquet keychain'), price: 150 },
  { id: 'heart-bow-keychain', name: 'Heart with Bow Keychain', image: asset('heart with bow keychain'), price: 150 },
  { id: 'hello-kitty-plushie', name: 'Hello Kitty Plushie', image: asset('Hello kitty plushie'), price: 1000 },
  { id: 'hello-kitty', name: 'Hello Kitty', image: asset('hellokitty rs'), price: 250 },
  { id: 'hello-kitty-wallet', name: 'Hello Kitty Wallet', image: asset('hellokitty wallet'), price: 800 },
  { id: 'james-cortis', name: 'James Cortis', image: asset('James Cortis'), price: 450 },
  { id: 'jellyfish-pink', name: 'Pink Jellyfish', image: asset('pink jellyfish'), price: 250 },
  { id: 'jellyfish', name: 'Jellyfish', image: asset('jellyfish 250 .PNG'), price: 250 },
  { id: 'jellyfish-variant', name: 'Jellyfish', image: asset('jellyfish 250.jpg'), price: 250 },
  { id: 'kuromi-plushie', name: 'Kuromi Plushie', image: asset('Kuromi Plushie'), price: 500 },
  { id: 'luffy-hat', name: 'Luffy Hat', image: asset('luffy 150'), price: 150 },
  { id: 'ace-hat', name: 'Ace Hat', image: asset('luffy 150'), price: 200 },
  { id: 'mikasa-scarf', name: 'Mikasa Scarf', image: asset('Mikasa scarf'), price: 1600 },
  { id: 'ocean-blue-jellyfish', name: 'Ocean Blue Jellyfish', image: asset('ocean blue jellyfish'), price: 250 },
  { id: 'penguin-keychain', name: 'Penguin Keychain', image: asset('Penguin Keychain'), price: 100 },
  { id: 'pink-pearl-wallet', name: 'Pink Pearl Wallet', image: asset('pink pearl wallet'), price: 500 },
  { id: 'blue-pearl-wallet', name: 'Blue Pearl Wallet', image: asset('Blue pearl wallet'), price: 700 },
  { id: 'starfish', name: 'Starfish', image: asset('STARFISH'), price: 100 },
  { id: 'strawberry-hat-plushie', name: 'Strawberry Hat Plushie', image: asset('strawberry hat plushie'), price: 800 },
  { id: 'topi', name: 'Hello kitty beanie', image: asset('topi 600'), price: 600 },
];
