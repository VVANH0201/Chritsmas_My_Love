/**
 * Tùy chỉnh nội dung website Giáng Sinh tại đây!
 * Bạn có thể thay đổi lời chúc, tin nhắn 6 món quà và ảnh kỷ niệm (trỏ tới file ảnh trong thư mục images/ hoặc link URL).
 */

function createFestiveCardSVG({ title, subtitle, bg1, bg2, accent, emoji, quote }) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 820">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="38%" r="48%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="600" height="820" fill="url(#bg)"/>
      <rect width="600" height="820" fill="url(#glow)"/>

      <!-- Subtle snowy hills -->
      <path d="M0 640 Q160 580 320 630 T600 615 L600 820 L0 820 Z" fill="rgba(255,255,255,0.08)"/>
      <path d="M0 690 Q200 640 420 685 T600 675 L600 820 L0 820 Z" fill="rgba(255,255,255,0.12)"/>

      <!-- Twinkling stars & snow -->
      <circle cx="95" cy="110" r="3" fill="#fff" opacity="0.8"/>
      <circle cx="170" cy="70" r="2" fill="#fde68a" opacity="0.9"/>
      <circle cx="480" cy="95" r="3.5" fill="#fff" opacity="0.7"/>
      <circle cx="520" cy="180" r="2.5" fill="#fde68a" opacity="0.85"/>
      <circle cx="120" cy="240" r="2" fill="#fff" opacity="0.6"/>
      <circle cx="450" cy="260" r="2" fill="#fff" opacity="0.65"/>
      <circle cx="75" cy="410" r="2.5" fill="#fff" opacity="0.5"/>
      <circle cx="535" cy="460" r="3" fill="#fff" opacity="0.55"/>

      <!-- Decorative double frame -->
      <rect x="28" y="28" width="544" height="764" rx="22" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
      <rect x="42" y="42" width="516" height="736" rx="16" fill="none" stroke="${accent}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="6 6"/>

      <!-- Top label -->
      <text x="300" y="102" text-anchor="middle" fill="#fde68a" font-family="Georgia, serif" font-size="18" letter-spacing="4">CHRISTMAS MEMORY</text>

      <!-- Center medallion -->
      <circle cx="300" cy="315" r="118" fill="rgba(255,255,255,0.09)" stroke="${accent}" stroke-width="2.5"/>
      <circle cx="300" cy="315" r="98" fill="rgba(15,23,42,0.35)"/>
      <text x="300" y="346" text-anchor="middle" font-size="96">${emoji}</text>

      <!-- Title & subtitle -->
      <text x="300" y="500" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="38" font-weight="bold">${title}</text>
      <text x="300" y="544" text-anchor="middle" fill="rgba(255,255,255,0.82)" font-family="sans-serif" font-size="21">${subtitle}</text>

      <!-- Divider -->
      <line x1="210" y1="585" x2="390" y2="585" stroke="${accent}" stroke-width="2" opacity="0.7"/>

      <!-- Quote -->
      <text x="300" y="640" text-anchor="middle" fill="#fef3c7" font-family="Georgia, serif" font-style="italic" font-size="22">${quote}</text>
      <text x="300" y="736" text-anchor="middle" fill="rgba(255,255,255,0.6)" font-family="sans-serif" font-size="16">✦ 25 · 12 · Merry Christmas ✦</text>
    </svg>
  `.trim();
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

window.CHRISTMAS_CONFIG = {
  // Màn hình nhập mật mã khi mới mở website
  // Bạn có thể thay photo bằng đường dẫn ảnh thật (ví dụ: "images/em.jpg") và đổi mật mã 4 số tại đây
  passcode: {
    code: "1008",
    title: "Món quà dành cho em",
    hint: "Gợi ý: Sinh nhật của người anh thương",
    photo: createFestiveCardSVG({
      title: "Gửi Em Yêu",
      subtitle: "Mùa Giáng Sinh an lành",
      bg1: "#3b101d",
      bg2: "#16382b",
      accent: "#fbbf24",
      emoji: "🎅",
      quote: "“Mở khóa để nhận 6 món quà nhỏ nhé!”",
    }),
  },

  // Cấu hình nhận lời ước nguyện cho trang admin.html
  // - Mặc định lưu ngay trên trình duyệt (localStorage) để thử nghiệm lập tức.
  // - Để nhận lời ước từ máy khác (khi đăng lên GitHub Pages), chỉ cần dán URL Firebase Realtime Database
  //   (miễn phí, ví dụ: "https://your-project-default-rtdb.firebaseio.com") vào firebaseDbUrl bên dưới!
  wishBackend: {
    firebaseDbUrl: "", // Ví dụ: "https://christmas-wishes-default-rtdb.firebaseio.com"
    webhookUrl: "",    // Tùy chọn: Formspree / Discord / Google Apps Script webhook
    adminPin: "1008",  // Mật mã mở trang admin.html
  },

  // Các dòng chữ rơi ngẫu nhiên sau khi hộp quà mang điều ước bay lên trời
  fallingTexts: [
    "Yêu em",
    "hẹ hẹ hẹ",
    "trabidao",
    "Mai Anh",
    "Thương em",
    "Nhớ em",
    "Thích em",
  ],

  // 6 món quà trong màn chơi platformer
  gifts: [
    {
      id: 1,
      icon: "❤️",
      title: "Món quà của hạnh phúc",
      message: "Chúc em một mùa Giáng Sinh vui vẻ, mỗi ngày đều có lý do để mỉm cười.",
      boxColor: "#e11d48",
      ribbonColor: "#fde047",
      slotColor: "#c84b31",
    },
    {
      id: 2,
      icon: "🎄",
      title: "Điều ước đêm Noel",
      message: "Mong mọi dự định và ước mơ nhỏ bé của em trong năm mới đều thành hiện thực.",
      boxColor: "#14b8a6",
      ribbonColor: "#fef08a",
      slotColor: "#d9534f",
    },
    {
      id: 3,
      icon: "✨",
      title: "Ánh sao bình an",
      message: "Chúc em luôn bình an, nhẹ nhàng và được bao bọc bởi thật nhiều yêu thương.",
      boxColor: "#eab308",
      ribbonColor: "#ef4444",
      slotColor: "#d49b27",
    },
    {
      id: 4,
      icon: "🧣",
      title: "Một chút ấm áp",
      message: "Trời lạnh rồi, nhớ mặc thật ấm và chăm sóc bản thân nhé!",
      boxColor: "#9333ea",
      ribbonColor: "#facc15",
      slotColor: "#8b5cf6",
    },
    {
      id: 5,
      icon: "🎁",
      title: "Niềm vui bất ngờ",
      message: "Mong rằng mỗi ngày trôi qua đều mang đến cho em những điều dịu dàng bất ngờ.",
      boxColor: "#ef4444",
      ribbonColor: "#f8fafc",
      slotColor: "#e06d53",
    },
    {
      id: 6,
      icon: "🌟",
      title: "Kỷ niệm đáng nhớ",
      message: "Cảm ơn em đã mang đến thật nhiều ánh sáng ấm áp cho mùa đông này.",
      boxColor: "#0ea5e9",
      ribbonColor: "#fde047",
      slotColor: "#3b82f6",
    },
  ],

  // Nội dung thiệp Giáng Sinh (hiện từng chữ kiểu máy đánh chữ)
  letterParagraphs: [
    "Gửi tới người anh thương,",
    "Vậy là sắp hết năm rồi nhỉ. Năm vừa qua được gặp em và cho đến thời điểm hiện tại em vẫn ở đây bên cạnh anh, đó là điều hạnh phúc nhất. Cảm ơn em đã xuất hiện bên anh và làm những ngày bình thường trở nên đáng nhớ hơn.",
    "Mong chúng ta sẽ luôn là một phần bình yên trong cuộc sống của nhau, không cần hoàn hảo, chỉ cần luôn chân thành và cùng nhau cố gắng.",
    "Chúc yêu dấu của anh giáng sinh này luôn vui vẻ, xinh đẹp, và đặc biệt là giáng sinh năm nay Ở BÊN ANH NHA. YÊU DẤU",
  ],

  // Ảnh kỷ niệm mở ra từ hộp quà rơi xuống của ông già Noel
  // Bạn có thể thay src bằng đường dẫn ảnh thật, ví dụ: "images/photo1.jpg"
  memories: [
    {
      src: createFestiveCardSVG({
        title: "Khoảnh Khắc Ấm Áp",
        subtitle: "Bên ánh đèn vàng đêm đông",
        bg1: "#2c1622",
        bg2: "#4b1d2e",
        accent: "#fb7185",
        emoji: "🎄",
        quote: "“Có em ở bên, mùa đông cũng hóa dịu dàng.”",
      }),
      caption: "Khoảnh khắc ấm áp nhất mùa Giáng Sinh 🎄",
    },
    {
      src: createFestiveCardSVG({
        title: "Nụ Cười Rạng Rỡ",
        subtitle: "Sưởi ấm cả một ngày gió lạnh",
        bg1: "#172554",
        bg2: "#1e3a5f",
        accent: "#38bdf8",
        emoji: "❄️",
        quote: "“Mỗi lần em cười là một lần tuyết thôi lạnh.”",
      }),
      caption: "Nụ cười làm sáng cả bầu trời đêm đông ❄️",
    },
    {
      src: createFestiveCardSVG({
        title: "Cốc Cacao Nóng",
        subtitle: "Ngọt ngào như những buổi hẹn hò",
        bg1: "#3b1d12",
        bg2: "#5c2c16",
        accent: "#fbbf24",
        emoji: "☕",
        quote: "“Chúc em luôn ngọt ngào và ấm áp.”",
      }),
      caption: "Một chút ngọt ngào dành riêng cho em ☕",
    },
    {
      src: createFestiveCardSVG({
        title: "Điều Ước Dưới Trăng",
        subtitle: "Gửi theo ánh sao đêm 25/12",
        bg1: "#1e1b4b",
        bg2: "#312e81",
        accent: "#c084fc",
        emoji: "🌟",
        quote: "“Mong mọi điều tốt đẹp nhất đều tìm đến em.”",
      }),
      caption: "Điều ước nhỏ dưới bầu trời đầy sao 🌟",
    },
    {
      src: createFestiveCardSVG({
        title: "Món Quà Bí Mật",
        subtitle: "Gói ghém thật nhiều thương yêu",
        bg1: "#14332b",
        bg2: "#1d4d3e",
        accent: "#34d399",
        emoji: "🎁",
        quote: "“Cảm ơn em vì đã luôn ở đây.”",
      }),
      caption: "Món quà nhỏ chứa đựng thật nhiều yêu thương 🎁",
    },
    {
      src: createFestiveCardSVG({
        title: "Giáng Sinh An Lành",
        subtitle: "Mãi vui vẻ và hạnh phúc nhé",
        bg1: "#3f1421",
        bg2: "#6b1d33",
        accent: "#fda4af",
        emoji: "❤️",
        quote: "“Merry Christmas, thương em thật nhiều.”",
      }),
      caption: "Merry Christmas! Thương em thật nhiều ❤️",
    },
  ],
};
