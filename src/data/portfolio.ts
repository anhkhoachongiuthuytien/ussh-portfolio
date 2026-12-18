export type BiomeId =
  | "surface"
  | "atlas"
  | "reef"
  | "kelp"
  | "twilight"
  | "current"
  | "aurelia"
  | "abyss"
  | "vent"
  | "ascent";

export type TransitionStyle =
  | "submersion"
  | "portal"
  | "current"
  | "ascension"
  | "tide";

export interface BiomeDefinition {
  id: BiomeId;
  route: string;
  label: string;
  shortLabel: string;
  depthLabel: string;
  depthMeters: number;
  zoneTitle: string;
  speciesLabel: string;
  imagePath: string;
  isDark: boolean;
  threeColors: {
    bg: string;
    fog: string;
    accent: string;
    secondary: string;
    light: string;
  };
}

export interface ProjectItem {
  slug: string;
  route: string;
  order: number;
  code: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  rubricCriterion: string;
  isExtension?: boolean;
  biomeId: BiomeId;
  depthLabel: string;
  depthMeters: number;
  zoneName: string;
  species: string;
  imagePath: string;
  driveFileId: string;
  drivePreviewUrl: string;
  driveViewUrl: string;
  originalFileName: string;
  tools: string[];
  summary: string;
}

export const STUDENT_PROFILE = {
  fullName: "Nguyễn Ánh Hồng",
  studentId: "25031116",
  university: "Trường Đại học Khoa học Xã hội và Nhân văn – ĐHQGHN",
  universityShort: "USSH – VNU",
  major: "Nhân học",
  className: "K70-NH",
  courseClass: "QHX: 5 - Nhóm 11",
  courseName: "Nhập môn Công nghệ số và Ứng dụng trí tuệ nhân tạo",
  motto: "AI là công cụ, sáng tạo là dấu ấn của riêng tôi.",
  avatarPath: "/images/avatar-nguyen-anh-hong.png",
  usshLogoPath: "/images/logo-ussh.png",
  driveFolderUrl:
    "https://drive.google.com/drive/folders/1dlsUkOqxQLlhQjFkVqFPTLmcEWpSo9xO?usp=sharing",
  hobbies:
    "Mình là người khá cởi mở. Trong thời gian rảnh, mình thích nghe nhạc, xem phim và đọc sách. Những sở thích này giúp mình thư giãn sau những giờ học tập.",
  studyGoals:
    "Trong quá trình học tập mình mong muốn tích lũy kiến thức chuyên môn, nâng cao kết quả học tập và rèn luyện các kỹ năng cần thiết. Đặc biệt mình muốn phát triển khả năng nghiên cứu, tư duy phản biện, sử dụng công nghệ số và ngoại ngữ để phục vụ việc học tập.",
  personalDirection:
    "Mình hướng đến việc trở thành một người tự tin, chủ động và có trách nhiệm. Trong tương lai mình mong muốn không ngừng hoàn thiện bản thân, tích lũy thêm kinh nghiệm, mở rộng hiểu biết và biết vận dụng những kiến thức đã học vào thực tiễn.",
  portfolioPurpose:
    "Portfolio này được xây dựng nhằm tổng hợp, lưu trữ và giới thiệu những bài tập, sản phẩm cá nhân mà mình đã thực hiện trong quá trình học tập môn Nhập môn Công nghệ số và Ứng dụng trí tuệ nhân tạo. Thông qua Portfolio mình mong muốn thể hiện những kiến thức và kỹ năng số đã được học, đồng thời rèn luyện khả năng ứng dụng công nghệ vào học tập, sáng tạo nội dung và giải quyết các nhiệm vụ thực tiễn. Đây cũng là nơi giúp mình theo dõi quá trình học tập, nhìn lại sự tiến bộ và lưu giữ những thành quả của bản thân.",
} as const;

export const BIOMES: Record<BiomeId, BiomeDefinition> = {
  surface: {
    id: "surface",
    route: "/",
    label: "Khởi hành",
    shortLabel: "0m · Mặt Biển",
    depthLabel: "0m → -50m",
    depthMeters: 0,
    zoneTitle: "Mặt Biển & Tầng Ánh Sáng",
    speciesLabel: "Đàn cá Boids & rùa biển xanh",
    imagePath: "/images/biomes/home-surface.jpg",
    isDark: false,
    threeColors: {
      bg: "#f2f7f6",
      fog: "#d8eceb",
      accent: "#c86446",
      secondary: "#134e6f",
      light: "#fff4df",
    },
  },
  atlas: {
    id: "atlas",
    route: "/projects",
    label: "Hải trình",
    shortLabel: "-50m · Hải Lưu",
    depthLabel: "-50m → -200m",
    depthMeters: 120,
    zoneTitle: "Trạm Lặn Hải Lưu",
    speciesLabel: "Cá đuối Manta Ray & tuyết biển",
    imagePath: "/images/biomes/projects-atlas.jpg",
    isDark: true,
    threeColors: {
      bg: "#0c2235",
      fog: "#091b2b",
      accent: "#3caea3",
      secondary: "#e2b979",
      light: "#a7dce3",
    },
  },
  reef: {
    id: "reef",
    route: "/projects/bai-1",
    label: "Bài 1",
    shortLabel: "-80m · San Hô Nông",
    depthLabel: "-80m",
    depthMeters: 80,
    zoneTitle: "Rạn San Hô Nông",
    speciesLabel: "Cá hề, cá bướm, cá đuôi gai & cá ngựa",
    imagePath: "/images/biomes/bai-1-files.jpg",
    isDark: true,
    threeColors: {
      bg: "#0b2433",
      fog: "#081c29",
      accent: "#48bcc7",
      secondary: "#e2825b",
      light: "#c8eef2",
    },
  },
  kelp: {
    id: "kelp",
    route: "/projects/bai-2",
    label: "Bài 2",
    shortLabel: "-180m · Rừng Tảo Bẹ",
    depthLabel: "-180m",
    depthMeters: 180,
    zoneTitle: "Rừng Tảo Bẹ",
    speciesLabel: "Rừng tảo bẹ khổng lồ, rồng biển lá & sư tử biển",
    imagePath: "/images/biomes/bai-2-hmong.jpg",
    isDark: true,
    threeColors: {
      bg: "#0a221f",
      fog: "#071a18",
      accent: "#4bb89a",
      secondary: "#dfba72",
      light: "#ccebd9",
    },
  },
  twilight: {
    id: "twilight",
    route: "/projects/bai-3",
    label: "Bài 3",
    shortLabel: "-450m · Chạng Vạng",
    depthLabel: "-450m",
    depthMeters: 450,
    zoneTitle: "Vùng Chạng Vạng",
    speciesLabel: "Cá đèn lồng & hạt lân tinh",
    imagePath: "/images/biomes/bai-3-ai.jpg",
    isDark: true,
    threeColors: {
      bg: "#0e243b",
      fog: "#091a2d",
      accent: "#60bdd0",
      secondary: "#e8a85a",
      light: "#9be0ec",
    },
  },
  current: {
    id: "current",
    route: "/projects/bai-4",
    label: "Bài 4",
    shortLabel: "-750m · Hợp Lưu",
    depthLabel: "-750m",
    depthMeters: 750,
    zoneTitle: "Dòng Hải Lưu Hợp Lưu",
    speciesLabel: "Hạt dòng chảy & đàn cá đồng bộ",
    imagePath: "/images/biomes/bai-4-collab.jpg",
    isDark: true,
    threeColors: {
      bg: "#0e1f33",
      fog: "#0a1728",
      accent: "#3695a4",
      secondary: "#e07a5f",
      light: "#8ecfd9",
    },
  },
  aurelia: {
    id: "aurelia",
    route: "/projects/bai-5",
    label: "Bài 5",
    shortLabel: "-1200m · Vườn Sứa",
    depthLabel: "-1200m",
    depthMeters: 1200,
    zoneTitle: "Vườn Sứa Phát Quang",
    speciesLabel: "Sứa phát quang Aurelia (Verlet)",
    imagePath: "/images/biomes/bai-5-culture.jpg",
    isDark: true,
    threeColors: {
      bg: "#081b24",
      fog: "#05131a",
      accent: "#5dc4d4",
      secondary: "#e5b96f",
      light: "#a8e6ee",
    },
  },
  abyss: {
    id: "abyss",
    route: "/projects/bai-6",
    label: "Bài 6",
    shortLabel: "-2400m · Rãnh Vực",
    depthLabel: "-2400m",
    depthMeters: 2400,
    zoneTitle: "Rãnh Vực Liêm Chính",
    speciesLabel: "Cá voi lưng gù & Ốc anh vũ Nautilus",
    imagePath: "/images/biomes/bai-6-ethics.jpg",
    isDark: true,
    threeColors: {
      bg: "#06111c",
      fog: "#040b14",
      accent: "#e2b979",
      secondary: "#67c7d8",
      light: "#9ce0ec",
    },
  },
  vent: {
    id: "vent",
    route: "/projects/bai-7",
    label: "Bài 7",
    shortLabel: "-3800m · Thủy Nhiệt",
    depthLabel: "-3800m",
    depthMeters: 3800,
    zoneTitle: "Miệng Phun Thủy Nhiệt",
    speciesLabel: "Luồng nhiệt hổ phách, mực biển sâu & khoáng chất",
    imagePath: "/images/biomes/bai-7-discourse.jpg",
    isDark: true,
    threeColors: {
      bg: "#07131c",
      fog: "#050d15",
      accent: "#d9824b",
      secondary: "#3d9ca8",
      light: "#e6b892",
    },
  },
  ascent: {
    id: "ascent",
    route: "/reflection",
    label: "Tổng kết",
    shortLabel: "-3800m → 0m",
    depthLabel: "-3800m → 0m",
    depthMeters: 3800,
    zoneTitle: "Hành Trình Trồi Lên Mặt Biển",
    speciesLabel: "Snell's Window, bọt khí, cá & rùa biển",
    imagePath: "/images/biomes/reflection-dawn.jpg",
    isDark: true,
    threeColors: {
      bg: "#091b2b",
      fog: "#0d283d",
      accent: "#e0a96d",
      secondary: "#6bc3cf",
      light: "#ffe8c2",
    },
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    slug: "bai-1",
    route: "/projects/bai-1",
    order: 1,
    code: "Bài tập 1 · Bài 1",
    title: "Máy tính và các thiết bị ngoại vi",
    shortTitle: "Quản lý tệp & thư mục",
    subtitle: "12 bước tổ chức tệp tin và thư mục khoa học trên Windows File Explorer",
    rubricCriterion: "Nhiệm vụ 1: Quản lý tệp & thư mục",
    biomeId: "reef",
    depthLabel: "-80m",
    depthMeters: 80,
    zoneName: "Rạn San Hô Nông",
    species: "Cá rạn san hô",
    imagePath: "/images/biomes/bai-1-files.jpg",
    driveFileId: "15nTYiPca-9Nz29jfITnx1KYP8kMMyQ63",
    drivePreviewUrl:
      "https://drive.google.com/file/d/15nTYiPca-9Nz29jfITnx1KYP8kMMyQ63/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/15nTYiPca-9Nz29jfITnx1KYP8kMMyQ63/view?usp=drivesdk",
    originalFileName: "Bài tập 1- bài 1: Máy tính và các thiết bị ngoại vi .docx",
    tools: ["Windows File Explorer", "Windows + E", "CamelCase", "Recycle Bin"],
    summary:
      "Thực hành 12 bước quản lý tệp & thư mục trên Windows File Explorer: D:\\ThucHanh_NguyenAnhHong\\, đổi tên GhiChu.txt → GhiChuQuanTrong.txt, thư mục con TaiLieu, DiChuyen.txt, Copy/Cut/Paste, Delete, Shift + Delete và Restore.",
  },
  {
    slug: "bai-2",
    route: "/projects/bai-2",
    order: 2,
    code: "Bài tập 2 · Bài 2",
    title: "Khai thác dữ liệu và thông tin",
    shortTitle: "Tìm kiếm & thẩm định học thuật",
    subtitle: "Biến đổi văn hóa người H'Mông ở Sa Pa — 12 nguồn thang 25 điểm & 6 nguồn Harvard",
    rubricCriterion: "Nhiệm vụ 2: Tìm kiếm & đánh giá thông tin",
    biomeId: "kelp",
    depthLabel: "-180m",
    depthMeters: 180,
    zoneName: "Rừng Tảo Bẹ",
    species: "Rừng tảo bẹ xanh rêu",
    imagePath: "/images/biomes/bai-2-hmong.jpg",
    driveFileId: "1IZxu0ap6nbYxCpRChiJJo7JBnkmAtvGY",
    drivePreviewUrl:
      "https://drive.google.com/file/d/1IZxu0ap6nbYxCpRChiJJo7JBnkmAtvGY/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/1IZxu0ap6nbYxCpRChiJJo7JBnkmAtvGY/view?usp=drivesdk",
    originalFileName: "Bài tập 2- bài 2: Khai thác dữ liệu và thông tin .docx",
    tools: ["Google Scholar", "Oxford Univ. Press", "SAGE 2026", "CRAAP 25đ"],
    summary:
      "Nghiên cứu Nhân học về biến đổi văn hóa người H'Mông ở Sa Pa; chấm 12 nguồn theo thang 25 điểm A/P/M/C/T và tuyển chọn 6 tài liệu chuẩn Harvard (Ó Briain 2018 23/25, Michaud & Turner 2017 21/25, Anekjumnongporn & Plueai-sri 2025 20/25).",
  },
  {
    slug: "bai-3",
    route: "/projects/bai-3",
    order: 3,
    code: "Bài tập 2 · Bài 3",
    title: "Tổng quan về trí tuệ nhân tạo",
    shortTitle: "Tiến hóa Prompt trên Gemini",
    subtitle: "3 tác vụ × 3 cấp độ Cơ bản → Cải tiến → Nâng cao cùng 5 kỹ thuật cốt lõi",
    rubricCriterion: "Nhiệm vụ 3: Viết Prompt hiệu quả",
    biomeId: "twilight",
    depthLabel: "-450m",
    depthMeters: 450,
    zoneName: "Vùng Chạng Vạng",
    species: "Cá đèn lồng & hạt lân tinh",
    imagePath: "/images/biomes/bai-3-ai.jpg",
    driveFileId: "1XHk46CfRrGTMI3jdeCaJl6M-U10msjhp",
    drivePreviewUrl:
      "https://drive.google.com/file/d/1XHk46CfRrGTMI3jdeCaJl6M-U10msjhp/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/1XHk46CfRrGTMI3jdeCaJl6M-U10msjhp/view?usp=drivesdk",
    originalFileName: "Bài tập 2- bài 3: Tổng quan về trí tuệ nhân tạo .docx",
    tools: ["Google Gemini", "Role Prompting", "Step-by-step", "Few-shot", "Self-checking"],
    summary:
      "Thực nghiệm Google Gemini trên 3 tác vụ học tập qua 3 phiên bản Cơ bản → Cải tiến → Nâng cao; vận dụng 5 kỹ thuật Prompt Engineering, tổng kết 7 nguyên tắc và quy trình 5 bước.",
  },
  {
    slug: "bai-4",
    route: "/projects/bai-4",
    order: 4,
    code: "Bài tập 3 · Bài 4",
    title: "Giao tiếp và hợp tác trong môi trường số",
    shortTitle: "Hợp tác dự án nhóm 7 ngày",
    subtitle: "Dự án 'Áp lực đồng trang lứa của sinh viên' trên Google Sheets, Docs, Drive & Zalo",
    rubricCriterion: "Nhiệm vụ 4: Hợp tác trực tuyến",
    biomeId: "current",
    depthLabel: "-750m",
    depthMeters: 750,
    zoneName: "Dòng Hải Lưu Hợp Lưu",
    species: "Hạt dòng chảy & đàn cá đồng bộ",
    imagePath: "/images/biomes/bai-4-collab.jpg",
    driveFileId: "1sh8YptzaT2qdQOtbwUXspilDj0TdqgNa",
    drivePreviewUrl:
      "https://drive.google.com/file/d/1sh8YptzaT2qdQOtbwUXspilDj0TdqgNa/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/1sh8YptzaT2qdQOtbwUXspilDj0TdqgNa/view?usp=drivesdk",
    originalFileName: "Bài tập 3- bài 4: Giao tiếp và hợp tác trong môi trường số .docx",
    tools: ["Google Sheets", "Google Docs", "Google Drive (4 thư mục)", "Zalo"],
    summary:
      "Điều phối dự án nhóm 7 ngày với bảng theo dõi 5 cột trên Google Sheets, thảo luận trên Google Docs, kho 4 thư mục con trên Google Drive và trao đổi nhanh qua Zalo; phân tích 3 thách thức & giải pháp.",
  },
  {
    slug: "bai-5",
    route: "/projects/bai-5",
    order: 5,
    code: "Bài tập 2 · Bài 5",
    title: "Sáng tạo nội dung số",
    shortTitle: "Infographic văn hóa Việt Nam",
    subtitle: "Đồng sáng tạo Infographic 'Giữ gìn hôm nay – Tiếp nối mai sau' qua 3 công cụ AI",
    rubricCriterion: "Nhiệm vụ 5: Sáng tạo nội dung với AI",
    biomeId: "aurelia",
    depthLabel: "-1200m",
    depthMeters: 1200,
    zoneName: "Vườn Sứa Phát Quang",
    species: "Sứa phát quang Aurelia",
    imagePath: "/images/biomes/bai-5-culture.jpg",
    driveFileId: "1D3abszk59BAT3JB8CMtQdPoBcNCibRSY",
    drivePreviewUrl:
      "https://drive.google.com/file/d/1D3abszk59BAT3JB8CMtQdPoBcNCibRSY/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/1D3abszk59BAT3JB8CMtQdPoBcNCibRSY/view?usp=drivesdk",
    originalFileName: "Bài tập 2- bài 5: Sáng tạo nội dung số .docx",
    tools: ["ChatGPT", "Microsoft Designer", "Canva"],
    summary:
      "Sản phẩm Infographic ngang 'Văn hóa truyền thống Việt Nam – Nét đẹp lưu giữ qua các thế hệ' kết hợp ChatGPT → Microsoft Designer → Canva cùng 4 lưu ý đạo đức sáng tạo.",
  },
  {
    slug: "bai-6",
    route: "/projects/bai-6",
    order: 6,
    code: "Bài tập 4 · Bài 6",
    title: "An toàn và liêm chính học thuật trong môi trường số",
    shortTitle: "7 nguyên tắc AI có trách nhiệm",
    subtitle: "Khung AI USSH, QĐ 4002 UEH, HMU & thực hành minh bạch 3 vòng prompt",
    rubricCriterion: "Nhiệm vụ 6: AI có trách nhiệm",
    biomeId: "abyss",
    depthLabel: "-2400m",
    depthMeters: 2400,
    zoneName: "Rãnh Vực Liêm Chính",
    species: "Cá voi lưng gù & Ốc anh vũ Nautilus",
    imagePath: "/images/biomes/bai-6-ethics.jpg",
    driveFileId: "1aGDfC7Ppb8chHmKaxwdBeDNyGsHtRttd",
    drivePreviewUrl:
      "https://drive.google.com/file/d/1aGDfC7Ppb8chHmKaxwdBeDNyGsHtRttd/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/1aGDfC7Ppb8chHmKaxwdBeDNyGsHtRttd/view?usp=drivesdk",
    originalFileName:
      "Bài tập 4- bài 6: An toàn và liêm chính học thuật trong môi trường số .docx",
    tools: ["Khung AI USSH (01/10/2025)", "UEH QĐ 4002", "ĐH Y Hà Nội", "ChatGPT"],
    summary:
      "Đối chiếu chính sách AI giữa USSH, UEH và ĐH Y Hà Nội; ghi nhật ký minh bạch 3 vòng prompt tiểu luận 'Bản sắc văn hóa trong bối cảnh toàn cầu hóa và di cư' và xác lập Bộ 7 nguyên tắc cá nhân.",
  },
  {
    slug: "bai-7",
    route: "/projects/bai-7",
    order: 7,
    code: "Bài tập 1 · Bài 7 (Mở rộng)",
    title: "AI trong Khoa học Xã hội và Nhân văn",
    shortTitle: "Diễn ngôn báo chí lũ Quảng Ngãi",
    subtitle: "So sánh Tuổi Trẻ Online vs. Báo Nhân Dân (27–28/11/2026; 21 xã/phường, 1.691 hộ dân)",
    rubricCriterion: "Sản phẩm mở rộng KHXH&NV",
    isExtension: true,
    biomeId: "vent",
    depthLabel: "-3800m",
    depthMeters: 3800,
    zoneName: "Miệng Phun Thủy Nhiệt",
    species: "Luồng nhiệt hổ phách & mực biển sâu",
    imagePath: "/images/biomes/bai-7-discourse.jpg",
    driveFileId: "1VFuaVeZss49D31GpK8W685DfKxE6Q86s",
    drivePreviewUrl:
      "https://drive.google.com/file/d/1VFuaVeZss49D31GpK8W685DfKxE6Q86s/preview",
    driveViewUrl:
      "https://drive.google.com/file/d/1VFuaVeZss49D31GpK8W685DfKxE6Q86s/view?usp=drivesdk",
    originalFileName: "Bài tập 1- bài 7: AI trong khoa học xã hội- và nhân văn .docx",
    tools: ["ChatGPT", "Phân tích diễn ngôn", "Tuổi Trẻ Online", "Báo Nhân Dân"],
    summary:
      "Ứng dụng ChatGPT phân tích và đối chiếu diễn ngôn giữa Tuổi Trẻ Online (nhấn mạnh cô lập, ngập sâu, khẩn cấp) và Báo Nhân Dân (trung tính, số liệu 21 xã/phường, 1.691 hộ dân và ứng phó chính quyền).",
  },
];

/* ============================================================================
   GESTURE INTERACTION DATASETS FOR EACH OF THE 7 PROJECT PAGES
   ============================================================================ */

export const BAI1_STEPS = [
  { step: 1, branch: "root", label: "Mở Windows File Explorer (Windows + E) & truy cập ổ D:" },
  { step: 2, branch: "root", label: "Khởi tạo thư mục gốc D:\\ThucHanh_NguyenAnhHong\\ không dấu CamelCase" },
  { step: 3, branch: "tailieu", label: "Tạo thư mục con TaiLieu bên trong thư mục gốc" },
  { step: 4, branch: "ghichu", label: "Tạo tệp văn bản GhiChu.txt lưu thông tin thực hành" },
  { step: 5, branch: "ghichu", label: "Đổi tên GhiChu.txt → GhiChuQuanTrong.txt nhất quán" },
  { step: 6, branch: "dichuyen", label: "Tạo tệp DiChuyen.txt phục vụ thao tác sao chép và di chuyển" },
  { step: 7, branch: "tailieu", label: "Sao chép (Ctrl + C / Ctrl + V) tệp sang thư mục TaiLieu" },
  { step: 8, branch: "dichuyen", label: "Cắt và di chuyển (Ctrl + X / Ctrl + V) DiChuyen.txt sang vị trí mới" },
  { step: 9, branch: "recycle", label: "Xóa mềm (Delete) tệp thử nghiệm đưa vào Recycle Bin" },
  { step: 10, branch: "recycle", label: "Mở Recycle Bin và khôi phục (Restore) tệp về đúng thư mục cũ" },
  { step: 11, branch: "recycle", label: "Phân biệt thao tác xóa vĩnh viễn (Shift + Delete) không qua thùng rác" },
  { step: 12, branch: "root", label: "Kiểm tra tổng thể cây thư mục và chụp minh chứng hoàn thiện" },
] as const;

export const BAI2_SOURCES = [
  { id: 1, title: "Ó Briain (2018)", venue: "Oxford Univ. Press", score: 23, apmct: "A:5 · P:5 · M:4 · C:5 · T:4", harvard: true },
  { id: 2, title: "Michaud & Turner (2017)", venue: "Tạp chí chuyên ngành", score: 21, apmct: "A:5 · P:4 · M:4 · C:4 · T:4", harvard: true },
  { id: 3, title: "Anekjumnongporn & Plueai-sri (2025)", venue: "Học thuật quốc tế", score: 20, apmct: "A:4 · P:4 · M:4 · C:4 · T:4", harvard: true },
  { id: 4, title: "SAGE Tourism & Culture (2026)", venue: "SAGE Journals", score: 20, apmct: "A:4 · P:4 · M:4 · C:4 · T:4", harvard: true },
  { id: 5, title: "Turner & Pham (2015)", venue: "Google Scholar", score: 19, apmct: "A:4 · P:4 · M:4 · C:4 · T:3", harvard: true },
  { id: 6, title: "Ngô Đức Thịnh / Tư liệu Nhân học", venue: "Nguồn học thuật mở", score: 19, apmct: "A:4 · P:4 · M:3 · C:4 · T:4", harvard: true },
  { id: 7, title: "Báo cáo Du lịch Lào Cai", venue: "Cổng thông tin mở", score: 17, apmct: "A:3 · P:4 · M:3 · C:4 · T:3", harvard: false },
  { id: 8, title: "Tạp chí Văn hóa Nghệ thuật", venue: "Tư liệu trong nước", score: 17, apmct: "A:4 · P:3 · M:3 · C:4 · T:3", harvard: false },
  { id: 9, title: "Kỷ yếu hội thảo du lịch cộng đồng", venue: "Nguồn mở", score: 16, apmct: "A:3 · P:3 · M:3 · C:4 · T:3", harvard: false },
  { id: 10, title: "Bài phân tích thổ cẩm Sa Pa", venue: "Báo chí chuyên đề", score: 16, apmct: "A:3 · P:3 · M:3 · C:3 · T:4", harvard: false },
  { id: 11, title: "Tổng hợp thực địa trực tuyến", venue: "Nguồn tham khảo mở", score: 15, apmct: "A:3 · P:3 · M:3 · C:3 · T:3", harvard: false },
  { id: 12, title: "Ghi chép blog du lịch văn hóa", venue: "Mạng xã hội / Blog", score: 13, apmct: "A:2 · P:3 · M:3 · C:2 · T:3", harvard: false },
] as const;

export const BAI3_TIERS = [
  {
    tier: "Tầng 1 · Cơ bản",
    depth: "-320m",
    prompt: "Tóm tắt bài học này và tạo cho tôi vài câu hỏi ôn tập.",
    note: "Câu lệnh ngắn, thiếu vai trò, thiếu bối cảnh học phần và không quy định cấu trúc đầu ra nên phản hồi còn dàn trải.",
    techniques: [] as string[],
  },
  {
    tier: "Tầng 2 · Cải tiến",
    depth: "-390m",
    prompt:
      "Hãy đóng vai giảng viên Nhân học, giải thích từng bước khái niệm biến đổi văn hóa và tóm tắt tài liệu thành 5 gạch đầu dòng rõ ràng cho sinh viên năm nhất.",
    note: "Đã bổ sung vai trò chuyên môn, đối tượng người đọc và yêu cầu trình bày theo từng bước cụ thể.",
    techniques: ["Role prompting", "Step-by-step", "Output format"],
  },
  {
    tier: "Tầng 3 · Nâng cao",
    depth: "-450m",
    prompt:
      "Đóng vai giảng viên Nhân học USSH. Suy luận từng bước để tóm tắt văn bản kèm ví dụ mẫu (few-shot), xuất bảng 3 cột (Khái niệm · Giải thích · Câu hỏi trắc nghiệm) và tự rà soát lỗi suy diễn ngoài văn bản trước khi trả lời.",
    note: "Hội tụ đủ 5 kỹ thuật Prompt Engineering, 7 nguyên tắc và chu trình 5 bước cải tiến lặp trên Google Gemini.",
    techniques: [
      "Role prompting",
      "Step-by-step",
      "Few-shot",
      "Output format",
      "Self-checking",
    ],
  },
] as const;

export const BAI4_TIMELINE = [
  { day: "Ngày 1", title: "Chốt đề tài & lập kho Drive", tools: ["Google Drive", "Zalo"], detail: "Khởi tạo thư mục DU AN GIUA KY - AP LUC DONG TRANG LUA cùng 4 thư mục con chuẩn hóa." },
  { day: "Ngày 2", title: "Phân công bảng 5 cột", tools: ["Google Sheets", "Zalo"], detail: "Thiết lập bảng theo dõi nhiệm vụ 5 cột minh bạch người phụ trách, hạn nộp và trạng thái." },
  { day: "Ngày 3", title: "Khảo sát & gom tư liệu", tools: ["Google Drive", "Google Docs"], detail: "Tập hợp nguồn tham khảo về áp lực đồng trang lứa của sinh viên vào kho chung." },
  { day: "Ngày 4", title: "Thảo luận & phản biện chéo", tools: ["Google Docs", "Zalo"], detail: "Góp ý trực tiếp bằng comment trên Google Docs, xử lý thách thức lệch khung giờ họp." },
  { day: "Ngày 5", title: "Biên tập nội dung chính", tools: ["Google Docs", "Google Sheets"], detail: "Cập nhật tiến độ từng hạng mục, đồng bộ thuật ngữ và tránh chồng chéo công việc." },
  { day: "Ngày 6", title: "Rà soát & hoàn thiện sản phẩm", tools: ["Google Drive", "Google Docs"], detail: "Kiểm tra tính nhất quán giữa báo cáo, slide và tệp lưu trữ cuối cùng." },
  { day: "Ngày 7", title: "Tổng kết & đánh giá nhóm", tools: ["Google Sheets", "Zalo"], detail: "Đúc kết 3 thách thức hợp tác trực tuyến và giải pháp khắc phục bền vững." },
] as const;

export const BAI5_STAGES = [
  {
    step: "01",
    label: "Ý tưởng · ChatGPT",
    detail: "Xây dựng cấu trúc 5 phần nội dung cô đọng và thông điệp 'Giữ gìn hôm nay – Tiếp nối mai sau' cho văn hóa truyền thống Việt Nam.",
  },
  {
    step: "02",
    label: "Hình ảnh · Microsoft Designer",
    detail: "Phác thảo và tạo minh họa nghệ thuật phản ánh các mảng di sản, lễ hội và đời sống văn hóa truyền thống.",
  },
  {
    step: "03",
    label: "Hoàn thiện · Canva",
    detail: "Kiểm duyệt chi tiết văn hóa, sắp đặt bố cục Infographic ngang hài hòa và trau chuốt chữ tiếng Việt.",
  },
  {
    step: "04",
    label: "4 nguyên tắc đạo đức",
    detail: "Minh bạch công cụ AI, tôn trọng độ xác thực văn hóa, tránh sao chép bản quyền và giữ dấu ấn sáng tạo con người.",
  },
] as const;

export const BAI6_PRINCIPLES = [
  { id: 1, title: "Minh bạch hóa việc sử dụng AI", detail: "Ghi rõ công cụ, vai trò hỗ trợ và lưu nhật ký 3 vòng prompt trong tiểu luận học thuật." },
  { id: 2, title: "Con người làm chủ tư duy phản biện", detail: "AI chỉ gợi mở và hỗ trợ cấu trúc; luận điểm cốt lõi phải xuất phát từ nghiên cứu cá nhân." },
  { id: 3, title: "Kiểm chứng mọi nguồn trích dẫn", detail: "Tuyệt đối không dùng tài liệu tham khảo do AI tự bịa; đối chiếu nguồn gốc chuẩn khoa học." },
  { id: 4, title: "Tuân thủ Khung năng lực AI nhà trường", detail: "Bám sát Khung AI USSH (01/10/2025), tham chiếu chuẩn mực QĐ 4002 UEH (18/12/2025) và HMU." },
  { id: 5, title: "Bảo vệ dữ liệu cá nhân & điền dã", detail: "Không đưa thông tin nhạy cảm của người tham gia phỏng vấn Nhân học lên công cụ AI công khai." },
  { id: 6, title: "Tôn trọng bản quyền & liêm chính", detail: "Không sao chép nguyên văn câu chữ AI thành bài nộp cá nhân; trích dẫn trung thực." },
  { id: 7, title: "Cập nhật đạo đức số liên tục", detail: "Lan tỏa nhận thức dùng AI có trách nhiệm qua Infographic dọc tông xanh dương – trắng." },
] as const;

export const BAI7_DISCOURSE = {
  eventMeta: "Đợt mưa lũ Quảng Ngãi · 27–28/11/2026 · 21 xã/phường · 1.691 hộ dân",
  tuoiTre: {
    outlet: "Tuổi Trẻ Online",
    date: "28/11/2026",
    tone: "Nhấn mạnh tính khẩn cấp & hiện trường",
    points: [
      "Tập trung khắc họa tình trạng cô lập, ngập sâu và áp lực cấp bách tại các khu dân cư.",
      "Ngôn ngữ giàu động từ mạnh và hình ảnh trực diện, đặt trải nghiệm khó khăn của người dân lên đầu bản tin.",
      "Nhịp câu nhanh, nhấn vào mức độ nguy cấp của diễn biến thời tiết trong 24 giờ.",
    ],
  },
  nhanDan: {
    outlet: "Báo Nhân Dân",
    date: "28/11/2026",
    tone: "Trung tính, số liệu & điều hành ứng phó",
    points: [
      "Hệ thống hóa số liệu tổng quan: 21 xã/phường bị ảnh hưởng, 1.691 hộ dân nằm trong vùng ngập.",
      "Nhấn mạnh phương án di dời dân an toàn, công điện chỉ đạo và lực lượng ứng phó của chính quyền.",
      "Giọng điệu chuẩn mực thông tấn, cấu trúc tin mạch lạc theo trục quản trị và khắc phục hậu quả.",
    ],
  },
} as const;

export const REFLECTION_SECTIONS = [
  {
    id: "growth",
    depthTag: "-3800m → -1200m",
    title: "Từ thao tác nền tảng đến tư duy công nghệ số có hệ thống",
    body: "Hành trình qua 7 bài tập là quá trình chuyển hóa rõ nét từ việc tổ chức tệp tin và thư mục ngăn nắp trên Windows File Explorer (Bài 1), thẩm định 12 nguồn học thuật theo thang 25 điểm 5 tiêu chí A/P/M/C/T (Bài 2), thiết kế câu lệnh Prompt tiến hóa trên Google Gemini (Bài 3), điều phối nhóm 7 ngày qua 4 nền tảng số (Bài 4), đồng sáng tạo Infographic văn hóa Việt Nam (Bài 5), xác lập Bộ 7 nguyên tắc liêm chính học thuật (Bài 6) cho đến phân tích diễn ngôn báo chí bằng AI (Bài 7).",
  },
  {
    id: "anthropology",
    depthTag: "-1200m → -450m",
    title: "Khi Nhân học song hành cùng Công nghệ số và AI",
    body: "Với một sinh viên ngành Nhân học tại Trường ĐH KHXH&NV – ĐHQGHN, công nghệ số và trí tuệ nhân tạo không thay thế sự thấu cảm hay trải nghiệm điền dã, mà trở thành chiếc kính lúp mở rộng khả năng đọc hiểu xã hội — từ việc lần theo biến đổi văn hóa của người H'Mông ở Sa Pa đến việc lắng nghe hai giọng điệu báo chí khác nhau trước cùng một đợt mưa lũ ở Quảng Ngãi.",
  },
  {
    id: "ethics",
    depthTag: "-450m → -50m",
    title: "Bản lĩnh liêm chính và dấu ấn sáng tạo cá nhân",
    body: "Điểm tâm đắc nhất của mình xuyên suốt học phần là ranh giới rõ ràng giữa công cụ và chủ thể sáng tạo: kiểm chứng từng nguồn tài liệu, kiểm duyệt từng chi tiết văn hóa trong hình ảnh AI tạo sinh, minh bạch quá trình tương tác prompt và luôn giữ vững chuẩn mực đạo đức học thuật.",
  },
  {
    id: "horizon",
    depthTag: "-50m → 0m · Ánh nắng mặt biển",
    title: "Trồi lên mặt nước cho những chặng nghiên cứu phía trước",
    body: "Bước ra khỏi học phần, mình mang theo bộ kỹ năng tổ chức tri thức khoa học, tư duy phản biện số và 7 nguyên tắc sử dụng AI có trách nhiệm để tiếp tục ứng dụng trực tiếp vào nghiên cứu chuyên ngành Nhân học và hành trình phát triển bản thân trong tương lai.",
  },
] as const;

export const DEPTH_RAIL_STOPS: {
  id: BiomeId;
  route: string;
  label: string;
  depthMeters: number;
}[] = [
  { id: "surface", route: "/", label: "Khởi hành", depthMeters: 0 },
  { id: "atlas", route: "/projects", label: "Hải trình", depthMeters: 50 },
  { id: "reef", route: "/projects/bai-1", label: "Bài 1", depthMeters: 80 },
  { id: "kelp", route: "/projects/bai-2", label: "Bài 2", depthMeters: 180 },
  { id: "twilight", route: "/projects/bai-3", label: "Bài 3", depthMeters: 450 },
  { id: "current", route: "/projects/bai-4", label: "Bài 4", depthMeters: 750 },
  { id: "aurelia", route: "/projects/bai-5", label: "Bài 5", depthMeters: 1200 },
  { id: "abyss", route: "/projects/bai-6", label: "Bài 6", depthMeters: 2400 },
  { id: "vent", route: "/projects/bai-7", label: "Bài 7", depthMeters: 3800 },
  { id: "ascent", route: "/reflection", label: "Tổng kết", depthMeters: 0 },
];

export function getBiomeForPath(pathname: string): BiomeDefinition {
  const clean = pathname.replace(/\/$/, "") || "/";
  if (clean === "/") return BIOMES.surface;
  if (clean === "/projects") return BIOMES.atlas;
  if (clean === "/reflection") return BIOMES.ascent;
  const project = PROJECTS.find((p) => p.route === clean);
  if (project) return BIOMES[project.biomeId];
  return BIOMES.surface;
}

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function resolveTransitionStyle(
  fromPath: string,
  toPath: string
): TransitionStyle {
  const from = fromPath.replace(/\/$/, "") || "/";
  const to = toPath.replace(/\/$/, "") || "/";
  if (to === "/") return "tide";
  if (to === "/reflection") return "ascension";
  if (from === "/" && to.startsWith("/projects")) return "submersion";
  if (from === "/projects" && to.startsWith("/projects/")) return "portal";
  if (from.startsWith("/projects/") && to.startsWith("/projects/"))
    return "current";
  if (to === "/projects") return "submersion";
  return "current";
}
