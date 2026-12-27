// Everything the page says, in English and Turkish.
export const TEXT = {
  en: {
    lang: "Türkçe", title: "Make your own cat", intro: "Type a name and its cat shows up. The same name always gives the same cat.", name: "Name",
    again: "Another cat", back: "Go back", png: "Download PNG", link: "Copy link", fits: "1024 px square. It fits Discord's circle.",
    saved: "Saved. Set it as your profile picture.", notSaved: "It wasn't saved. Try again.", copied: "Link copied. Your cat travels with it.", notCopied: "Couldn't copy it. Here it is:",
    dress: "Change a part", reset: "Let every part be random again", random: "Random", family: "Up for adoption", adopt: "Tap one to take it home.",
    dev: "Use the cats in your own app", api: "This address is the picture itself. Change the seed, get another cat.", copy: "Copy",
    pSeed: "any text. Use a random value, never an email or a user id.", pV: "keeps today's drawing for good, even if the cats are redrawn later.", pFormat: "svg or png.", pSize: "16 to 1200 pixels.", pRadius: "0 is square, 50 is a circle.",
    meet: "Lila is a real cat. Meet her.", source: "The code is open on GitHub", privacy: "Your cat is drawn on your own device. This site has no accounts, no cookies and no trackers.", pet: "Pet the cat",
  },
  tr: {
    lang: "English", title: "Kendi kedini yap", intro: "Bir isim yaz, kedisi gelsin. Aynı isim hep aynı kediyi verir.", name: "İsim",
    again: "Başka kedi", back: "Geri dön", png: "PNG indir", link: "Linki kopyala", fits: "1024 piksel kare. Discord'un yuvarlağına tam oturur.",
    saved: "İndi. Profil resmi yapabilirsin.", notSaved: "İnmedi, bir daha dene.", copied: "Link kopyalandı, kedin de içinde.", notCopied: "Kopyalanamadı, link burada:",
    dress: "Bir yerini değiştir", reset: "Her şeyi yeniden rastgele yap", random: "Rastgele", family: "Yuva arayanlar", adopt: "Birine dokun, senin olsun.",
    dev: "Kedileri kendi uygulamanda kullan", api: "Bu adres resmin kendisi. seed değişince kedi de değişir.", copy: "Kopyala",
    pSeed: "herhangi bir metin. Rastgele bir değer kullan, e-posta ya da kullanıcı numarası olmasın.", pV: "çizimler sonradan değişse bile bugünkü kediyi korur.", pFormat: "svg ya da png.", pSize: "16 ile 1200 piksel arası.", pRadius: "0 kare, 50 daire.",
    meet: "Lila gerçek bir kedi. Tanış.", source: "Kodu GitHub'da herkese açık", privacy: "Kedin kendi cihazında çiziliyor. Bu sitede hesap, çerez ve takip yok.", pet: "Kediyi sev",
  },
};

// Lila's remarks. mood: the parts of her face that change while she says it
export const LILA_SAYS = {
  hello: { mood: {}, en: ["I'm Lila. All of these cats started with my face."], tr: ["Ben Lila. Bu kedilerin hepsi benim yüzümden çıktı."] },
  again: { mood: { look: "left" }, en: ["Nice ears. Mine are better.", "That one owes me a fish.", "Hm. Good whiskers.", "I've seen this one on our roof.", "Is this one staying for dinner?"], tr: ["Kulaklar güzel. Benimkiler daha güzel.", "Bunun bana balık borcu var.", "Hm. Bıyıklar fena değil.", "Bunu bizim çatıda görmüştüm.", "Bu da mı yemeğe kalıyor?"] },
  picky: { mood: { eyes: "sleepy", mouth: "pout", look: "left" }, en: ["Still looking? My nap starts at four."], tr: ["Hâlâ mı seçiyorsun? Dörtte uykum var."] },
  pet: { mood: { eyes: "grumpy", mouth: "pout", look: "left" }, en: ["Excuse me? I'm right here.", "I saw that."], tr: ["Pardon? Ben buradayım.", "Gördüm onu."] },
  png: { mood: { eyes: "happy", mouth: "open" }, en: ["Good choice. Not me, but good."], tr: ["İyi seçim. Ben değil ama iyi."] },
  link: { mood: { eyes: "wink", mouth: "smile" }, en: ["Go on, show them."], tr: ["Hadi, göster onlara."] },
  part: { mood: { look: "down" }, en: ["Better.", "Ooh, bold.", "I would never. But you do it."], tr: ["Daha iyi oldu.", "Vay, cesur seçim.", "Ben asla yapmam. Ama sen yap."] },
  adopt: { mood: { eyes: "soft" }, en: ["Be nice to that one."], tr: ["Ona iyi bak."] },
  lila: { mood: { eyes: "happy", mouth: "smile" }, en: ["Finally, someone with taste."], tr: ["Sonunda zevkli biri."] },
};

/** part: [English, Turkish, { option: [English, Turkish] }], in the order of the tabs */
export const PARTS = {
  pattern: ["Fur", "Desen", { solid: ["Plain", "Düz"], tabby: ["Tabby", "Tekir"], calico: ["Calico", "Üç renkli"], tortie: ["Tortie", "Kaplumbağa"], tuxedo: ["Tuxedo", "Smokinli"], points: ["Siamese", "Siyam"], patches: ["Patches", "Benekli"], split: ["Two faces", "İki yüzlü"] }],
  coat: ["Colour", "Renk", { white: ["White", "Beyaz"], cream: ["Cream", "Krem"], orange: ["Ginger", "Sarman"], cinnamon: ["Cinnamon", "Tarçın"], brown: ["Brown", "Kahve"], chocolate: ["Chocolate", "Çikolata"], black: ["Black", "Siyah"], gray: ["Grey", "Gri"], silver: ["Silver", "Gümüş"], lilac: ["Lilac", "Leylak"] }],
  white: ["White fur", "Beyazlar", { none: ["None", "Yok"], chin: ["Chin", "Çene"], muzzle: ["Muzzle", "Ağız çevresi"], blaze: ["Blaze", "Alna kadar"] }],
  eyes: ["Eyes", "Gözler", { round: ["Round", "Yuvarlak"], big: ["Huge", "Kocaman"], almond: ["Almond", "Badem"], sleepy: ["Sleepy", "Uykulu"], grumpy: ["Grumpy", "Huysuz"], soft: ["Pleading", "Yalvaran"], happy: ["Happy", "Mutlu"], closed: ["Asleep", "Uyuyan"], wink: ["Wink", "Göz kırpan"] }],
  eyeColor: ["Eye colour", "Göz rengi", { green: ["Green", "Yeşil"], mint: ["Mint", "Nane"], gold: ["Gold", "Altın"], amber: ["Amber", "Kehribar"], copper: ["Copper", "Bakır"], blue: ["Blue", "Mavi"], aqua: ["Aqua", "Turkuaz"], hazel: ["Hazel", "Ela"], odd: ["One of each", "Biri mavi"] }],
  mouth: ["Mouth", "Ağız", { smile: ["Smile", "Gülümseyen"], pout: ["Pout", "Küskün"], open: ["Laugh", "Gülen"], chat: ["Meow", "Miyavlayan"], tongue: ["Tongue", "Dil çıkaran"], fangs: ["Fangs", "Dişlek"], smirk: ["Smirk", "Muzip"] }],
  ears: ["Ears", "Kulaklar", { tall: ["Tall", "Uzun"], round: ["Round", "Yuvarlak"], wide: ["Wide", "Geniş"], small: ["Small", "Küçük"], folded: ["Folded", "Kıvrık"], lynx: ["Lynx", "Vaşak"] }],
  head: ["Head", "Kafa", { fluffy: ["Fluffy", "Pofuduk"], round: ["Round", "Yuvarlak"], wide: ["Chubby", "Tombul"], wedge: ["Slim", "İnce"], square: ["Square", "Köşeli"] }],
  fluff: ["Fluff", "Tüyler", { short: ["Short", "Kısa"], medium: ["Medium", "Orta"], long: ["Long", "Uzun"] }],
  tuft: ["Hairdo", "Perçem", { none: ["None", "Yok"], small: ["Small", "Küçük"], wild: ["Wild", "Dağınık"] }],
  whiskers: ["Whiskers", "Bıyık", { long: ["Long", "Uzun"], short: ["Short", "Kısa"], curly: ["Curly", "Kıvrık"], droopy: ["Droopy", "Sarkık"] }],
  nose: ["Nose", "Burun", { triangle: ["Triangle", "Üçgen"], heart: ["Heart", "Kalp"], button: ["Button", "Düğme"], broad: ["Broad", "Geniş"] }],
  noseColor: ["Nose colour", "Burun rengi", { pink: ["Pink", "Pembe"], coral: ["Coral", "Mercan"], mauve: ["Mauve", "Gül kurusu"], brown: ["Brown", "Kahve"], black: ["Black", "Siyah"] }],
  look: ["Gaze", "Bakış", { center: ["At you", "Sana"], left: ["Left", "Sola"], right: ["Right", "Sağa"], up: ["Up", "Yukarı"], down: ["Down", "Aşağı"] }],
  pupils: ["Pupils", "Göz bebeği", { wide: ["Wide", "Kocaman"], medium: ["Medium", "Orta"], slim: ["Slim", "İnce"] }],
  background: ["Background", "Arka plan", { lavender: ["Lavender", "Lavanta"], sky: ["Sky", "Gökyüzü"], lagoon: ["Lagoon", "Lagün"], sage: ["Sage", "Adaçayı"], butter: ["Butter", "Tereyağı"], peach: ["Peach", "Şeftali"], rose: ["Rose", "Gül"], sand: ["Sand", "Kum"], plum: ["Plum", "Mürdüm"], navy: ["Navy", "Lacivert"], pine: ["Pine", "Çam"], clay: ["Clay", "Kiremit"], none: ["None", "Yok"] }],
};

// Names for random cats. What you see is the whole seed, so typing it again brings the same cat.
export const TITLES = {
  en: ["Captain", "Little", "Professor", "Doctor", "Chef", "Agent", "Major", "Lucky", "Sunday", "Midnight", "Pirate", "Detective", "Cosmic", "Tiny", "Secret", "Pilot", "Mighty", "Cousin", "Judge", "Rocket", "Winter", "Velvet", "Moon", "Golden"],
  tr: ["Kaptan", "Minik", "Profesör", "Doktor", "Şef", "Ajan", "Binbaşı", "Şanslı", "Pazar", "Gece", "Korsan", "Dedektif", "Kozmik", "Ufak", "Gizli", "Pilot", "Koca", "Kuzen", "Hâkim", "Roket", "Kış", "Kadife", "Ay", "Mahalle"],
};
export const NAMES = ["Mochi", "Biscuit", "Noodle", "Simit", "Lokum", "Pamuk", "Zeytin", "Boncuk", "Olive", "Waffle", "Pickle", "Miso", "Toast", "Bean", "Button", "Marble", "Cocoa", "Maple", "Clover", "Pepper", "Muffin", "Peanut", "Pudding", "Sesame", "Truffle", "Dumpling", "Tofu", "Nutmeg", "Bagel", "Crumb", "Kumpir", "Duman", "Minnak", "Karamel", "Limon", "Badem", "Ponpon", "Pasta", "Ravioli", "Soba"];
