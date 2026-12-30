(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ReviewData = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const styles = [
    {
      id: "casual",
      name: "口语自然",
      en: "Casual",
      desc: "像朋友聊天",
      accent: "green",
    },
    {
      id: "formal",
      name: "官方严谨",
      en: "Formal",
      desc: "克制、专业",
      accent: "navy",
    },
    {
      id: "enthusiastic",
      name: "热情种草",
      en: "Enthusiastic",
      desc: "有感染力的夸",
      accent: "coral",
    },
    {
      id: "concise",
      name: "简洁干练",
      en: "Concise",
      desc: "短句直给",
      accent: "slate",
    },
    {
      id: "humorous",
      name: "幽默轻松",
      en: "Humorous",
      desc: "带点小机智",
      accent: "mustard",
    },
    {
      id: "analytical",
      name: "专业测评",
      en: "Analytical",
      desc: "有依据地拆解",
      accent: "plum",
    },
  ];

  const categories = [
    {
      id: "general",
      name: "通用商品",
      features: ["build quality", "value for money", "ease of use", "packaging", "finish"],
    },
    {
      id: "electronics",
      name: "数码电子",
      features: ["battery life", "build quality", "setup process", "charging speed", "portable design"],
    },
    {
      id: "home",
      name: "家居生活",
      features: ["build quality", "compact size", "ease of cleaning", "sturdiness", "finish"],
    },
    {
      id: "pets",
      name: "宠物用品",
      features: ["softness", "warmth", "ease of cleaning", "size", "durability"],
    },
    {
      id: "beauty",
      name: "美妆个护",
      features: ["lightweight texture", "subtle scent", "ease of application", "packaging", "gentle formula"],
    },
    {
      id: "fashion",
      name: "服饰鞋包",
      features: ["fit", "fabric quality", "comfort", "stitching", "versatility"],
    },
    {
      id: "food",
      name: "食品饮料",
      features: ["flavor", "freshness", "packaging", "portion size", "ingredient quality"],
    },
    {
      id: "outdoors",
      name: "户外运动",
      features: ["durability", "grip", "portability", "weather resistance", "ease of setup"],
    },
    {
      id: "software",
      name: "软件应用",
      features: ["interface", "loading speed", "reliability", "export options", "onboarding"],
    },
  ];

  // 仅使用 example.com / .net / .org 保留域名，避免误发到真实邮箱。
  const emailDomains = ["example.com", "example.net", "example.org"];

  const firstNames = [
    "Olivia", "Emma", "Liam", "Noah", "Sophia", "James", "Mia", "Lucas",
    "Amelia", "Ethan", "Harper", "Mason", "Evelyn", "Logan", "Abigail", "Elijah",
    "Emily", "Carter", "Ella", "Benjamin", "Chloe", "Henry", "Grace", "Jack",
    "Lily", "Owen", "Zoe", "Leo", "Nora", "Samuel", "Maya", "Daniel",
    "Hannah", "Nathan", "Aria", "Caleb", "Ruby", "Ryan", "Lucy", "Isaac",
    "Clara", "Adrian", "Naomi", "Miles", "Eva", "Julian", "Lydia", "Connor",
    "Stella", "Aaron", "Alice", "Dylan", "Sadie", "Marcus", "Ivy", "Theo",
    "Elena", "Finn", "Jade", "Victor", "Rose", "Claire", "Evan", "Sofia",
  ];

  const lastNames = [
    "Bennett", "Carter", "Collins", "Diaz", "Edwards", "Foster", "Garcia", "Hayes",
    "Irving", "Jenkins", "Kim", "Lopez", "Miller", "Nguyen", "Owens", "Parker",
    "Quinn", "Reed", "Silva", "Turner", "Underwood", "Vance", "Walker", "Young",
    "Zhang", "Adams", "Brooks", "Chen", "Davis", "Evans", "Fisher", "Grant",
    "Harris", "Johnson", "King", "Lewis", "Martin", "Nelson", "Ortiz", "Patel",
    "Price", "Roberts", "Scott", "Taylor", "Ward", "Wright", "Bell", "Cooper",
    "Donovan", "Ellis", "Ford", "Gray", "Holland", "Ito", "Jones", "Keller",
    "Lane", "Moore", "Nash", "Perry", "Ross", "Shaw", "Tran", "Webb",
  ];

  // 4 星专属的“小缺点”，让好评更可信，也避免和 5 星文案混淆。
  const miniCaveats = [
    "The packaging arrived a little scuffed, though the product itself was fine.",
    "I wish the instructions were a touch clearer, but it did not take long to figure out.",
    "It took a day longer to arrive than I expected, though the wait was worth it.",
    "The price felt a little high at first, though the quality mostly justifies it.",
    "It is not perfect, but the few small flaws are easy to overlook.",
    "Getting started took slightly longer than expected, but the result made up for it.",
  ];

  const templates = {
    casual: {
      positive: {
        titles: [
          "Honestly, it's a keeper",
          "Way better than I expected",
          "Really glad I gave this a try",
          "Just a really solid buy",
        ],
        bodies: [
          "I've been using {product} for a couple of weeks now, and it's slotted into my routine without any fuss. The {feature} is the part that really won me over. For the price, I wasn't expecting it to feel this well thought out.",
          "I bought {product} on a whim after reading a few reviews, and I'm glad I did. It does exactly what I need it to do, and the {feature} is a real strength. Nothing about it feels cheap or rushed.",
          "Okay, I'm impressed. {product} showed up well packed and was ready to use in no time. I've used it almost every day since, and the {feature} has been a real plus. It's one of those purchases I don't have to think about.",
          "I wasn't sure what to expect from {product}, but it turned out to be a really easy win. The {feature} caught my attention right away, and the rest of it just works. I've already recommended it to two friends.",
          "This has become one of my favorite everyday buys. {product} feels sturdier than I expected, and the {feature} is genuinely well done rather than just a marketing line. It's simple, it works, and I don't find myself wishing for much else.",
        ],
        closers: [
          "I'd happily recommend it to a friend.",
          "No regrets on this one.",
          "I'd buy it again without thinking twice.",
        ],
      },
      neutral: {
        titles: [
          "It's fine, just not amazing",
          "Mixed feelings on this one",
          "Does the job, mostly",
          "Okay, with a few annoyances",
        ],
        bodies: [
          "I've had {product} for a few weeks, and my feelings are still a bit mixed. It does the basics fine and the {feature} is decent, but nothing about it really wows me. For the price, I expected a little more polish.",
          "{product} gets the job done, and that's the main thing. The {feature} is okay, though it isn't as impressive as the listing made it sound. A few small details feel like an afterthought.",
          "There's a lot to like here, and a few things that bug me. The {feature} is a highlight, but the overall finish could be better. It's not a bad buy, just not a standout one.",
          "I wanted to love {product}, and I do like parts of it. It's easy enough to use and the {feature} works as advertised. The problem is that a couple of little annoyances keep it from feeling like a great deal.",
          "After a month with {product}, I'd call it perfectly average. Getting started was simple and the {feature} is fine, but the overall quality is just okay. It's the kind of thing that works until you find something better.",
        ],
        closers: [
          "It's fine for now, but I'd shop around before buying again.",
          "I wouldn't stop a friend from buying it, but I wouldn't rave about it either.",
          "Honestly, I'm still on the fence about it.",
        ],
      },
      negative: {
        titles: [
          "Yeah, this one's going back",
          "Not what I was hoping for",
          "Wanted to like it, but no",
          "Save yourself the hassle",
        ],
        bodies: [
          "I really wanted to like {product}, but it's been one small letdown after another. The {feature} is nowhere near as good as the description suggests, and the overall feel is cheaper than I expected. I gave it a fair shot for two weeks before deciding it wasn't for me.",
          "{product} arrived looking fine, but the experience went downhill from there. The {feature} is a real weak spot, and I kept running into little issues that made it frustrating to use. I shouldn't have to work this hard to get a product to do its job.",
          "This one missed the mark for me. I was disappointed by the {feature}, and the finish feels rough for the price. The listing made it sound much more polished than what actually showed up.",
          "I've tried to make {product} work, and I'm giving up. The {feature} is a constant source of frustration, and the whole thing feels like it needed another round of testing. Not worth the money in my book.",
          "What a letdown. {product} looks good in photos, but in actual use the {feature} is underwhelming and the quality is not there. I expected a lot more for what I paid.",
        ],
        closers: [
          "I wouldn't buy this again.",
          "I'd suggest looking at other options first.",
          "Save your money for something better.",
        ],
      },
    },
    formal: {
      positive: {
        titles: [
          "A well-made product that delivers",
          "Exceeds expectations in daily use",
          "A dependable choice",
          "Thoughtful design and solid performance",
        ],
        bodies: [
          "I have used {product} regularly for the past three weeks, and it has performed consistently. The {feature} is particularly impressive and reflects careful attention to detail. The product arrived in excellent condition and was ready to use with minimal preparation.",
          "{product} was delivered promptly and matched the description provided by the seller. In use, it feels well constructed and dependable. I was especially pleased with the {feature}, which adds practical value rather than serving as a marketing feature.",
          "After approximately one month of use, I can confirm that {product} performs as intended. The {feature} is a notable strength, and the overall finish is of a high standard. It has integrated smoothly into my daily routine.",
          "This is a thoughtfully designed product. {product} was simple to get started with, and every component appears to have been made with care. The {feature} stands out in particular, and the product represents fair value at its current price.",
          "I am pleased with this purchase. {product} arrived on time and in good condition, and it has met every expectation set by the listing. The {feature} is a clear plus, and the overall experience has been positive from start to finish.",
        ],
        closers: [
          "I would recommend it without reservation.",
          "It is a purchase I would make again.",
          "Overall, this is a reliable choice.",
        ],
      },
      neutral: {
        titles: [
          "Satisfactory, with room for improvement",
          "Adequate for basic needs",
          "Competent, though not exceptional",
          "A mixed but acceptable experience",
        ],
        bodies: [
          "{product} fulfills its basic purpose, although the overall experience is mixed. The {feature} is adequate, but it does not stand out from comparable products. The finish is acceptable, though a more considered approach to small details would improve the product.",
          "I have used {product} for several weeks. It was straightforward to begin using, and the {feature} is as described. However, a few aspects of the design feel less refined than expected, which keeps it from being a strong recommendation.",
          "{product} is a competent product with a few notable shortcomings. The {feature} is reasonable overall, and delivery was prompt. That said, the overall finish and attention to detail do not quite justify the asking price.",
          "My experience with {product} has been acceptable but not exceptional. The {feature} is satisfactory, and the product functions as intended. It simply lacks the polish that would make it stand out in a crowded category.",
          "The product arrives well packaged and works as expected. The {feature} is reasonable, though its benefits are modest in practice. It is a serviceable option, but I would advise comparing alternatives before purchasing.",
        ],
        closers: [
          "It is a reasonable option for basic needs.",
          "I would compare alternatives before buying.",
          "Overall, an average experience.",
        ],
      },
      negative: {
        titles: [
          "Falls short of the product description",
          "Inconsistent quality and performance",
          "Not recommended in its current form",
          "A disappointing purchase",
        ],
        bodies: [
          "{product} did not meet the standard set by its listing. The {feature} was notably weaker than described, and several small defects became apparent during normal use. I would expect better quality control at this price point.",
          "My experience with {product} was unsatisfactory. The {feature} did not meet the standard advertised, and the overall quality feels insufficiently robust. The product arrived intact, but it did not perform to the standard I expected.",
          "{product} fell short of expectations in several respects. The {feature} is poorly executed, and the finish does not reflect the advertised quality. Given the price, I cannot recommend it in its current form.",
          "I used {product} for two weeks before concluding that it was not suitable for my needs. The {feature} underperformed, and the overall experience was frustrating. The listing overstates what the product actually delivers.",
          "The quality of {product} is inconsistent with the description. The {feature} is a clear weak point, and the product does not feel as robust as comparable options. I would advise potential buyers to review the specifications carefully.",
        ],
        closers: [
          "I have requested a return.",
          "I would not recommend this product.",
          "I would advise looking at alternative options.",
        ],
      },
    },
    enthusiastic: {
      positive: {
        titles: [
          "Okay, I'm obsessed!",
          "This totally exceeded my expectations",
          "Where has this been all my life?",
          "A new everyday favorite",
        ],
        bodies: [
          "I am genuinely thrilled with {product}! From the moment it arrived, it felt like a thoughtful purchase. The {feature} is such a standout, and I keep finding little reasons to appreciate it more. It has made my day-to-day routine noticeably easier.",
          "Can we talk about {product} for a second? It arrived quickly, looked fantastic out of the box, and has not disappointed once. The {feature} is exactly what I was hoping for, and the quality feels far beyond the price.",
          "This was an instant favorite for me! {product} is simple to use and delivers on every promise. I was especially impressed by the {feature}, which makes the whole thing feel really well considered.",
          "I had high hopes for {product}, and it cleared the bar with room to spare. The {feature} is fantastic, the design feels polished, and everything works the way it should. I have already told a few friends to take a look!",
          "What a pleasant surprise! {product} turned out even better than I expected. The {feature} is a real win, and the whole product feels like it was made by people who care. It has earned a permanent spot in my routine.",
        ],
        closers: [
          "I could not be happier with it!",
          "If you're on the fence, just go for it!",
          "Consider me a very happy customer.",
        ],
      },
      neutral: {
        titles: [
          "Good, but I wanted to love it",
          "There's a lot to like here",
          "Close to great, just not quite",
          "Fun, with a few caveats",
        ],
        bodies: [
          "I really wanted to love {product}, and there is a lot I do like. The {feature} is genuinely nice, and it looks good out of the box. A few small things hold it back from being a favorite, though.",
          "{product} is good, just not quite great for me. The {feature} is a real plus and getting started was quick, but a couple of details feel less polished than I expected. I am not sending it back, but I am not rushing to buy another either.",
          "There's real potential here! The {feature} is a highlight, and the product is easy enough to use. Unfortunately, the finish could be better, and that keeps it from feeling as special as it could be.",
          "I had fun trying {product}, and parts of it really shine. The {feature} is a nice touch, and it arrives ready to go. It just did not blow me away the way I hoped, especially at this price.",
          "This is a solid idea with a few rough edges. I like the {feature}, and it is simple enough to pick up. A little more attention to quality would turn it from a maybe into a definite yes.",
        ],
        closers: [
          "A little more polish and this would be a winner.",
          "I'd recommend it with a few caveats.",
          "I'm keeping it, but I'm not over the moon.",
        ],
      },
      negative: {
        titles: [
          "Such a letdown",
          "I really wanted this to work",
          "Not the win I was hoping for",
          "Sadly, this one missed the mark",
        ],
        bodies: [
          "I had such high hopes for {product}, and I have been let down at every turn. The {feature} is nowhere near as impressive as the photos suggest, and the whole thing feels less polished than it should. I really wanted to be writing a rave review, but I can't.",
          "Oh man, this one was a disappointment. {product} looked promising, but the {feature} fell flat and a few small defects showed up almost immediately. I really expected better.",
          "I don't like writing negative reviews, but {product} really missed the mark for me. The {feature} is a letdown, and the overall quality feels far below the price. I expected so much more.",
          "What a shame. {product} arrived looking nice, but using it has been a frustrating experience. The {feature} is not up to scratch, and I keep noticing little things that should have been fixed before launch.",
          "I wanted to be the person raving about {product}, but nope. The {feature} underdelivered, the finish feels cheap, and the whole thing seems rushed. My excitement did not last long.",
        ],
        closers: [
          "I'm sending it back.",
          "I really can't recommend it.",
          "I'd hold off on this one.",
        ],
      },
    },
    concise: {
      positive: {
        titles: [
          "Exactly what I needed",
          "Simple, effective, worth it",
          "Great little purchase",
          "Does the job well",
        ],
        bodies: [
          "Simple to use, well made, and exactly what I needed. The {feature} is a real highlight.",
          "{product} arrived quickly and worked straight away. The {feature} stands out, and the price is fair.",
          "No fuss, no surprises. {product} does its job, and the {feature} is genuinely useful.",
          "Well made, easy to use, and fairly priced. I'm impressed by the {feature}.",
          "A straightforward buy. {product} feels solid, performs well, and the {feature} is a clear plus.",
        ],
        closers: [
          "Would buy again.",
          "Recommended.",
          "A solid pick.",
        ],
      },
      neutral: {
        titles: [
          "Does the job, mostly",
          "Okay, not great",
          "A few pros and cons",
          "Fine, but unremarkable",
        ],
        bodies: [
          "Does the job, but nothing special. The {feature} is fine, and the price is about average.",
          "{product} works as expected. The {feature} is decent, though the finish could be better.",
          "Easy to use, but the build quality is only okay. The {feature} is the best part.",
          "A mixed bag. Delivery was quick and the {feature} works, but a few details feel cheap.",
          "Average overall. {product} gets the basics right, but the {feature} is underwhelming.",
        ],
        closers: [
          "Fine for now.",
          "I'd compare options first.",
          "An average experience overall.",
        ],
      },
      negative: {
        titles: [
          "Not worth the money",
          "Disappointing",
          "Wouldn't buy again",
          "Missed the mark",
        ],
        bodies: [
          "Poor value. The {feature} is weak and the build quality feels cheap.",
          "{product} looked good online but disappointed in use. The {feature} is a letdown.",
          "Not built to last. The {feature} is poorly done, and the finish feels rushed.",
          "Flimsy and frustrating. I expected more from {product}, especially the {feature}.",
          "Regret buying this. The {feature} is not up to par, and the quality is below the price.",
        ],
        closers: [
          "Returning it.",
          "Wouldn't recommend.",
          "Look elsewhere.",
        ],
      },
    },
    humorous: {
      positive: {
        titles: [
          "I didn't expect to love it this much",
          "Consider me pleasantly surprised",
          "My impulse buy actually paid off",
          "Better than my last bad decision",
        ],
        bodies: [
          "I bought {product} with modest expectations and a slight sense of doom. Turns out it's actually great. The {feature} is the unexpected hero, and I have not once wanted to throw it across the room. That's a win in my book.",
          "Somehow, {product} has become the most useful thing I've bought this month. The {feature} is exactly as promised, which feels almost suspicious these days. I keep waiting for a catch, but so far, nothing.",
          "I was fully prepared to write a grumpy review. Instead, {product} showed up, did its job, and made me look like I knew what I was doing. The {feature} is a nice bonus too. Annoyingly good, honestly.",
          "My track record with online purchases is questionable, so {product} had low expectations to clear. It cleared them and then some. The {feature} is genuinely helpful, and nothing arrived broken or covered in mystery dust.",
          "Plot twist: {product} is actually really good. The {feature} is a solid win, getting started was painless, and it hasn't given me a single reason to complain. I might have to start trusting online reviews again.",
        ],
        closers: [
          "Who knew? I'd buy it again.",
          "I'll take the win.",
          "No complaints from me, for once.",
        ],
      },
      neutral: {
        titles: [
          "We're in an 'it's complicated' phase",
          "Does the job, minus the confetti",
          "A solid meh with some bright spots",
          "Close, but no victory lap",
        ],
        bodies: [
          "{product} and I are in a complicated relationship. The {feature} is genuinely nice, but a couple of small flaws keep annoying me. We're not breaking up yet, but I'm keeping my options open.",
          "Does {product} do the job? Sure. Does it make me want to write a love letter? Not exactly. The {feature} is fine, and the finish is okay, but the whole thing is a bit forgettable.",
          "I wanted a victory lap, and instead I got a polite nod. The {feature} works, and it was easy enough to get started, but nothing here feels especially exciting. It's the beige cardigan of products.",
          "Not bad, not amazing, just sort of there. {product} showed up on time, the {feature} is as expected, and a few details could use a bit more love. It's the kind of purchase you forget you made.",
          "I had high hopes and medium results. The {feature} is a bright spot, and the product is easy enough to use. Everything else lands firmly in 'fine, I guess' territory.",
        ],
        closers: [
          "We'll see how it goes.",
          "I'll probably keep it, but I'm not doing a happy dance.",
          "Consider my expectations officially managed.",
        ],
      },
      negative: {
        titles: [
          "Well, that was a waste of money",
          "I've had better experiences with Mondays",
          "Into the returns pile it goes",
          "Not the plot twist I wanted",
        ],
        bodies: [
          "I gave {product} a fair chance, and it responded by being disappointing. The {feature} is a mess, the finish feels cheap, and my enthusiasm left the building within minutes. I've had more fun assembling flat-pack furniture.",
          "Well, {product} arrived, and so did my regret. The {feature} is nowhere near as good as advertised, and the overall quality feels like it was chosen by someone in a hurry. At least the box was nice.",
          "I wanted a product, not a side quest. The {feature}? Underwhelming. Build quality? Questionable. The photos made {product} look a lot better than what showed up. I've already started the return process in my head.",
          "{product} is the product equivalent of a shrug. The {feature} is a letdown, the whole thing feels less impressive than the listing suggested, and the best part of the whole experience was opening the box. That's not a great sign.",
          "I had such high hopes for {product}. The {feature} had other plans. Between the underwhelming quality and the tiny frustrations, I've run out of patience and good jokes.",
        ],
        closers: [
          "My wallet has filed a complaint.",
          "I'm filing this one under 'never again'.",
          "I would not recommend this adventure.",
        ],
      },
    },
    analytical: {
      positive: {
        titles: [
          "Strong performance for the price",
          "A well-executed product at a fair price",
          "Impressive where it counts",
          "A smart buy for everyday use",
        ],
        bodies: [
          "After three weeks of daily use, {product} has proven reliable. The {feature} is a noticeable strength, and the construction feels appropriate for the price. I would place it among the stronger options in its category.",
          "{product} gets the fundamentals right: straightforward setup, consistent performance, and a clean finish. The {feature} is a meaningful advantage rather than a decorative feature. For most buyers, it represents a sensible purchase.",
          "The main strength of {product} is its balance. Nothing feels over-engineered, and the {feature} is implemented well. It handles everyday use without issue, and the price is reasonable for what you get.",
          "From a value standpoint, {product} is easy to recommend. The {feature} is a genuine strength, the overall quality holds up well in ordinary use, and there are no major usability problems. It compares favorably with pricier alternatives I have tried.",
          "I tested {product} across two weeks of regular use, and it held up well. Build quality is solid, the {feature} is a real plus, and the learning curve is short. There is little here to fault at this price.",
        ],
        closers: [
          "It is a sound choice for most buyers.",
          "I would buy it again at this price.",
          "A solid recommendation overall.",
        ],
      },
      neutral: {
        titles: [
          "Solid basics, uneven execution",
          "A fair product with clear trade-offs",
          "Works as advertised, with limitations",
          "Average value for the price",
        ],
        bodies: [
          "{product} covers the essentials but makes a few compromises. The {feature} is adequate, and setup is straightforward. However, the finish and small details do not match the standard set by the best products in this category.",
          "On balance, {product} is serviceable. The {feature} is as described, and the price is not unreasonable. Still, the overall execution feels average, and a few design choices could be improved.",
          "The strengths of {product} are clear: easy setup, consistent basic performance, and a reasonable price. The weaknesses are equally clear: the {feature} is underwhelming, and the finish feels less refined than expected.",
          "I found {product} to be a mixed value. The {feature} is functional, and daily use is straightforward. Yet the product lacks the polish and long-term reliability of better options at a similar price.",
          "Performance is fair, but not impressive. The {feature} is acceptable, and the product is easy to use. Buyers should compare alternatives if polish and long-term reliability matter to them.",
        ],
        closers: [
          "I would compare alternatives before buying.",
          "It is a reasonable option for basic needs.",
          "Overall, an average experience.",
        ],
      },
      negative: {
        titles: [
          "Poor value relative to the price",
          "The fundamentals need work",
          "A below-average product",
          "Not competitive at this price point",
        ],
        bodies: [
          "{product} does not justify its price. The {feature} underperforms compared with the description, and the overall quality is below what I would expect in this range. Buyers should consider alternatives.",
          "The fundamentals are weak. Getting started was not difficult, but the {feature} was disappointing, and the finish feels less robust than comparable products. That combination is hard to recommend.",
          "After two weeks of use, {product} has not performed to a satisfactory standard. The {feature} is inconsistent, and small defects became noticeable early on. The product does not offer good value at its current price.",
          "There are too many compromises here. The {feature} is a clear weakness, the build quality feels below average, and the price is too high for what is delivered. It is not competitive in this category.",
          "I wanted to give {product} a fair assessment, and the result is disappointing. The {feature} is not as good as claimed, and the overall execution feels rushed. I would not recommend it to buyers seeking a reliable product.",
        ],
        closers: [
          "Better options are available.",
          "I would return it and look elsewhere.",
          "It does not earn a recommendation from me.",
        ],
      },
    },
  };

  return {
    styles,
    categories,
    firstNames,
    lastNames,
    emailDomains,
    miniCaveats,
    templates,
  };
});
