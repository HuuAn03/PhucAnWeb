export type Locale = "vi" | "en" | "zh";

export const LOCALE_COOKIE_NAME = "phucan_lang";

export interface StorefrontDictionary {
  nav: {
    home: string;
    catalog: string;
    aboutFactory: string;
    contact: string;
    callWarehouse: string;
    demoBanner: string;
    menuLabel: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    headlineLead: string;
    headlineAccent: string;
    headlineTail: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    trustShipping: string;
    trustPacking: string;
    trustDirect: string;
    hotlineLabel: string;
    qcBadgeValue: string;
    qcBadgeLabel: string;
  };
  factory: {
    sectionEyebrow: string;
    sectionTitle: string;
    sectionSubtitle: string;
    prevSlide: string;
    nextSlide: string;
    slides: {
      title: string;
      caption: string;
      metric: string;
      tag: string;
    }[];
  };
  home: {
    categoriesTitle: string;
    categoriesSubtitle: string;
    viewAllProducts: string;
    viewWholesaleQuote: string;
    recentTitle: string;
    recentSubtitle: string;
    openFullCatalog: string;
    prevProduct: string;
    nextProduct: string;
    marqueeItems: string[];
    ctaEyebrow: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaZalo: string;
    ctaCatalog: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    minPriceLabel: string;
    maxPriceLabel: string;
    filterButton: string;
    filterTrigger: string;
    clearFilters: string;
    allCategories: string;
    productsCount: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    emptyTitle: string;
    emptySubtitle: string;
  };
  product: {
    defaultCategory: string;
    contactForPrice: string;
    unitLabel: string;
    moqPrefix: string;
    breadcrumbHome: string;
    breadcrumbCatalog: string;
    skuLabel: string;
    wholesalePriceLabel: string;
    retailPriceLabel: string;
    moqLabel: string;
    unitNameLabel: string;
    packingSpecLabel: string;
    zaloButton: string;
    callButton: string;
    callShort: string;
    messengerButton: string;
    prefilledLabel: string;
    copyButton: string;
    copiedButton: string;
    copiedStatusPrefix: string;
    copiedStatusSuffix: string;
    specsTitle: string;
    specsEmptyPrefix: string;
    descriptionTitle: string;
    descriptionFallback: string;
    relatedTitle: string;
    viewMore: string;
    imagePlaceholderNote: string;
    inquiryTemplate: string;
    zoomHint: string;
    closeLightbox: string;
  };
  footer: {
    about: string;
    quickLinksTitle: string;
    contactTitle: string;
    hotlinePrefix: string;
    zaloLink: string;
    moqNote: string;
    mapTitle: string;
    mapDirections: string;
  };
  quoteCart: {
    buttonLabel: string;
    addButton: string;
    addedButton: string;
    addFullButton: string;
    drawerTitle: string;
    drawerSubtitle: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseCatalog: string;
    quantityLabel: string;
    moqHint: string;
    subtotalLabel: string;
    contactPriceNote: string;
    itemsCountLabel: string;
    totalUnitsLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    copyAndZaloButton: string;
    copyOnlyButton: string;
    copiedButton: string;
    clearAll: string;
    removeItem: string;
    addedToastPrefix: string;
    addedToastSuffix: string;
    viewListAction: string;
    inquiryHeader: string;
    inquiryNoteLabel: string;
  };
  tour: {
    replayLabel: string;
    stepOf: string;
    skip: string;
    prev: string;
    next: string;
    finish: string;
    steps: {
      title: string;
      description: string;
    }[];
  };
}

export const dictionaries: Record<Locale, StorefrontDictionary> = {
  vi: {
    nav: {
      home: "Trang chủ",
      catalog: "Danh mục sỉ",
      aboutFactory: "Về xưởng",
      contact: "Liên hệ",
      callWarehouse: "Gọi kho",
      demoBanner:
        "Đang hiển thị dữ liệu mẫu (chưa kết nối Supabase trong .env.local).",
      menuLabel: "Mở menu điều hướng",
    },
    hero: {
      eyebrow: "Xưởng gia dụng sỉ trực tiếp",
      headline: "Nguồn hàng gia dụng tinh khôi cho đại lý hiện đại",
      headlineLead: "Nguồn hàng gia dụng",
      headlineAccent: "tinh khôi",
      headlineTail: "cho đại lý hiện đại",
      subtitle:
        "Giải pháp cung ứng sỉ đồ bếp, lưu trữ và vệ sinh nhà cửa chất lượng cao — đóng thùng chuẩn quy cách, giá sỉ minh bạch và báo giá nhanh qua Zalo.",
      searchPlaceholder: "Tìm sản phẩm hoặc mã SKU (VD: PAH-NB01)...",
      searchButton: "Tìm kiếm",
      trustShipping: "Giao toàn quốc",
      trustPacking: "Đóng thùng 5 lớp",
      trustDirect: "Giá sỉ tận xưởng",
      hotlineLabel: "Hotline kho",
      qcBadgeValue: "100%",
      qcBadgeLabel: "Kiểm định QC",
    },
    factory: {
      sectionEyebrow: "Năng lực sản xuất & Kho vận",
      sectionTitle: "Quy trình Xưởng & Kho vận PhucAnHouse",
      sectionSubtitle:
        "Kiểm soát đồng bộ từ dây chuyền sản xuất, kiểm định từng lô hàng đến đóng thùng carton 5 lớp sẵn sàng giao đại lý toàn quốc.",
      prevSlide: "Ảnh công xưởng trước",
      nextSlide: "Ảnh công xưởng tiếp theo",
      slides: [
        {
          title: "Sản xuất & Lắp ráp đồng bộ",
          caption:
            "Dây chuyền gia công dụng cụ gia dụng kiểm soát chặt chất liệu và độ hoàn thiện trên từng lô hàng.",
          metric: "Công suất ổn định quanh năm",
          tag: "Xưởng sản xuất",
        },
        {
          title: "Kiểm định chất lượng 100%",
          caption:
            "Mỗi mã hàng đều được kiểm tra độ bền, khớp nối và độ an toàn trước khi nhập kho xuất sỉ.",
          metric: "Kiểm tra 100% trước đóng gói",
          tag: "Kiểm soát QC",
        },
        {
          title: "Đóng thùng carton chuẩn B2B",
          caption:
            "Quy cách đóng thùng tối ưu chống va đập, thuận tiện vận chuyển chành xe và giao đại lý các tỉnh.",
          metric: "Thùng 5 lớp chống sốc",
          tag: "Đóng gói đại lý",
        },
        {
          title: "Kho thành phẩm sẵn giao ngay",
          caption:
            "Quản lý theo mã SKU rõ ràng giúp chốt đơn nhanh và xuất kho ngay trong ngày.",
          metric: "Giao hàng toàn quốc",
          tag: "Kho vận",
        },
      ],
    },
    home: {
      categoriesTitle: "Danh mục ngành hàng",
      categoriesSubtitle: "Chọn nhanh nhóm hàng sỉ để xem bảng giá và quy cách đóng thùng.",
      viewAllProducts: "Xem tất cả",
      viewWholesaleQuote: "Xem báo giá sỉ",
      recentTitle: "Sản phẩm nổi bật",
      recentSubtitle:
        "Các mã hàng bán chạy, minh bạch giá sỉ và MOQ — chọn sản phẩm để xem thông số và nhắn Zalo.",
      openFullCatalog: "Mở toàn bộ danh mục",
      prevProduct: "Sản phẩm trước",
      nextProduct: "Sản phẩm tiếp theo",
      marqueeItems: [
        "Inox 304 chuẩn bếp từ",
        "Thủy tinh Borosilicate 400°C",
        "Thùng carton 5 lớp B2B",
        "Kiểm định QC 100%",
        "Giá sỉ tận xưởng",
        "Xuất kho nhanh trong ngày",
      ],
      ctaEyebrow: "Hợp tác đại lý & Cửa hàng",
      ctaTitle: "Cần bảng giá sỉ đầy đủ hoặc tư vấn ghép đơn nhập hàng?",
      ctaSubtitle:
        "Đội ngũ kho sỉ PhucAnHouse hỗ trợ gửi file báo giá mới nhất theo số lượng thùng và tư vấn vận chuyển chành xe toàn quốc.",
      ctaZalo: "Nhắn Zalo nhận bảng giá",
      ctaCatalog: "Khám phá danh mục sỉ",
    },
    catalog: {
      title: "Danh mục sản phẩm sỉ",
      subtitle:
        "Tra cứu nhanh theo tên hàng hoặc mã SKU, lọc theo ngành hàng và khoảng giá sỉ để lập đơn nhập hàng.",
      searchLabel: "Tìm tên sản phẩm hoặc mã SKU",
      searchPlaceholder: "VD: nồi inox, PAH-NB01...",
      minPriceLabel: "Giá sỉ từ (đ)",
      maxPriceLabel: "Đến (đ)",
      filterButton: "Áp dụng",
      filterTrigger: "Lọc nâng cao",
      clearFilters: "Xóa bộ lọc",
      allCategories: "Tất cả",
      productsCount: "sản phẩm",
      sortNewest: "Mới nhất",
      sortPriceAsc: "Giá sỉ: Thấp đến cao",
      sortPriceDesc: "Giá sỉ: Cao đến thấp",
      emptyTitle: "Không tìm thấy sản phẩm nào khớp bộ lọc",
      emptySubtitle:
        "Hãy thử xóa bớt bộ lọc giá hoặc tìm bằng mã SKU khác.",
    },
    product: {
      defaultCategory: "Gia dụng",
      contactForPrice: "Liên hệ báo giá",
      unitLabel: "Đơn vị",
      moqPrefix: "MOQ",
      breadcrumbHome: "Trang chủ",
      breadcrumbCatalog: "Danh mục sỉ",
      skuLabel: "Mã SKU",
      wholesalePriceLabel: "Giá sỉ tham khảo",
      retailPriceLabel: "Giá lẻ đề xuất",
      moqLabel: "Số lượng tối thiểu (MOQ)",
      unitNameLabel: "Đơn vị tính",
      packingSpecLabel: "Quy cách đóng thùng",
      zaloButton: "Nhắn Zalo hỏi giá sỉ",
      callButton: "Gọi",
      callShort: "Gọi",
      messengerButton: "Messenger",
      prefilledLabel: "Nội dung soạn sẵn",
      copyButton: "Chép",
      copiedButton: "Đã chép",
      copiedStatusPrefix: "Đã sao chép mã",
      copiedStatusSuffix:
        "vào bộ nhớ tạm — bạn chỉ cần dán vào khung chat Zalo.",
      specsTitle: "Thông số kỹ thuật",
      specsEmptyPrefix: "Liên hệ Zalo để nhận bảng thông số chi tiết cho mã",
      descriptionTitle: "Mô tả sản phẩm",
      descriptionFallback:
        "Sản phẩm dụng cụ gia dụng phân phối sỉ trực tiếp từ kho PhucAnHouse.",
      relatedTitle: "Sản phẩm cùng danh mục",
      viewMore: "Xem thêm",
      imagePlaceholderNote:
        "Ảnh sản phẩm sẽ hiển thị khi Admin tải lên",
      inquiryTemplate:
        "Chào PhucAnbroom, tôi muốn hỏi giá sỉ mã {sku} - {name} (MOQ {moq} {unit}).",
      zoomHint: "Nhấn để phóng to",
      closeLightbox: "Đóng xem ảnh",
    },
    footer: {
      about:
        "Chuyên sản xuất và phân phối sỉ dụng cụ gia dụng, đồ bếp và vật dụng nhà cửa cho đại lý, cửa hàng bán lẻ và doanh nghiệp.",
      quickLinksTitle: "Điều hướng nhanh",
      contactTitle: "Liên hệ kho sỉ",
      hotlinePrefix: "Hotline",
      zaloLink: "Nhắn Zalo nhận bảng giá sỉ",
      moqNote: "Giá sỉ áp dụng theo số lượng tối thiểu (MOQ) từng mã hàng.",
      mapTitle: "Bản đồ kho sỉ",
      mapDirections: "Chỉ đường",
    },
    quoteCart: {
      buttonLabel: "Phiếu báo giá",
      addButton: "+ Báo giá",
      addedButton: "Đã thêm",
      addFullButton: "Thêm vào phiếu báo giá",
      drawerTitle: "Phiếu yêu cầu báo giá",
      drawerSubtitle:
        "Điều chỉnh số lượng dự kiến và gửi trọn danh sách mã hàng sang Zalo kho sỉ.",
      emptyTitle: "Chưa có mã hàng nào trong phiếu",
      emptySubtitle:
        "Hãy chọn các sản phẩm bạn muốn nhập sỉ để tổng hợp và hỏi giá một lần.",
      browseCatalog: "Xem danh mục sỉ",
      quantityLabel: "Số lượng",
      moqHint: "MOQ",
      subtotalLabel: "Tạm tính đơn sỉ",
      contactPriceNote: "Chưa gồm các mã \"Liên hệ báo giá\"",
      itemsCountLabel: "Số mã hàng",
      totalUnitsLabel: "Tổng số lượng",
      noteLabel: "Ghi chú thêm (tùy chọn)",
      notePlaceholder: "VD: Gửi chành xe Cần Thơ, báo giá theo 5 thùng...",
      copyAndZaloButton: "Copy đơn & Mở Zalo",
      copyOnlyButton: "Chỉ chép đơn",
      copiedButton: "Đã chép đơn",
      clearAll: "Xóa hết",
      removeItem: "Xóa khỏi phiếu",
      addedToastPrefix: "Đã thêm mã",
      addedToastSuffix: "vào phiếu báo giá.",
      viewListAction: "Xem phiếu",
      inquiryHeader: "Chào PhucAnbroom, tôi muốn xin báo giá sỉ danh sách sản phẩm sau:",
      inquiryNoteLabel: "Ghi chú",
    },
    tour: {
      replayLabel: "Hướng dẫn sử dụng",
      stepOf: "Bước",
      skip: "Bỏ qua",
      prev: "Trước",
      next: "Tiếp theo",
      finish: "Bắt đầu xem hàng",
      steps: [
        {
          title: "Tìm nhanh theo tên hoặc mã SKU",
          description:
            "Nhập tên sản phẩm hoặc mã SKU (VD: PAH-NB01) vào thanh tìm kiếm để tra cứu ngay giá sỉ và quy cách đóng thùng.",
        },
        {
          title: "Khám phá theo từng ngành hàng",
          description:
            "Dải danh mục tự động xoay vòng — chạm vào bất kỳ nhóm hàng nào để lọc nhanh các mã sản phẩm thuộc nhóm đó.",
        },
        {
          title: "Gom nhiều mã vào Phiếu báo giá",
          description:
            "Thay vì hỏi từng sản phẩm, hãy bấm nút \"+ Báo giá\" trên các thẻ sản phẩm bạn quan tâm để gom chung vào một phiếu.",
        },
        {
          title: "Chỉnh số lượng & Copy gửi Zalo 1 lần",
          description:
            "Mở Phiếu báo giá ở đây để điều chỉnh số lượng dự kiến, sau đó bấm \"Copy đơn & Mở Zalo\" để gửi trọn danh sách cho kho sỉ.",
        },
      ],
    },
  },

  en: {
    nav: {
      home: "Home",
      catalog: "Wholesale",
      aboutFactory: "Factory",
      contact: "Contact",
      callWarehouse: "Call us",
      demoBanner:
        "Showing sample data (Supabase is not configured in .env.local yet).",
      menuLabel: "Open navigation menu",
    },
    hero: {
      eyebrow: "Factory-direct wholesale",
      headline: "Fresh household essentials for modern retailers",
      headlineLead: "Fresh household goods",
      headlineAccent: "crafted clean",
      headlineTail: "for modern retailers",
      subtitle:
        "Factory-direct kitchenware, food storage, and home care tools with standardized 5-ply carton packing, transparent wholesale pricing, and instant Zalo quotes.",
      searchPlaceholder: "Search product name or SKU (e.g. PAH-NB01)...",
      searchButton: "Search",
      trustShipping: "Nationwide shipping",
      trustPacking: "5-ply export cartons",
      trustDirect: "Factory-direct pricing",
      hotlineLabel: "Warehouse hotline",
      qcBadgeValue: "100%",
      qcBadgeLabel: "QC Inspected",
    },
    factory: {
      sectionEyebrow: "Manufacturing & Logistics",
      sectionTitle: "PhucAnHouse Factory & Fulfillment Process",
      sectionSubtitle:
        "End-to-end quality control from in-house assembly and batch inspection to reinforced 5-ply cartons ready for nationwide wholesale dispatch.",
      prevSlide: "Previous factory photo",
      nextSlide: "Next factory photo",
      slides: [
        {
          title: "Production & Assembly Line",
          caption:
            "In-house household manufacturing line ensuring consistent materials and finish across every batch.",
          metric: "Stable year-round output",
          tag: "Manufacturing",
        },
        {
          title: "100% Batch Quality Control",
          caption:
            "Every SKU undergoes durability, fitting, and safety checks before entering wholesale inventory.",
          metric: "100% pre-pack QC",
          tag: "Quality Control",
        },
        {
          title: "B2B Carton Packaging",
          caption:
            "Reinforced 5-ply cartons designed for safe bulk transport and provincial freight shipping.",
          metric: "5-ply protective cartons",
          tag: "Wholesale Packing",
        },
        {
          title: "Ready-to-Ship Warehouse",
          caption:
            "Structured SKU inventory for fast order confirmation and same-day dispatch.",
          metric: "In-stock bulk fulfillment",
          tag: "Logistics",
        },
      ],
    },
    home: {
      categoriesTitle: "Product Categories",
      categoriesSubtitle: "Browse wholesale lines with clear carton specs and MOQ.",
      viewAllProducts: "View all",
      viewWholesaleQuote: "View wholesale list",
      recentTitle: "Featured Products",
      recentSubtitle:
        "Popular wholesale SKUs with transparent pricing and MOQ — select any item for specs and instant Zalo inquiry.",
      openFullCatalog: "Full catalog",
      prevProduct: "Previous product",
      nextProduct: "Next product",
      marqueeItems: [
        "304 Stainless Cookware",
        "400°C Borosilicate Glass",
        "5-Ply B2B Cartons",
        "100% QC Inspected",
        "Factory-Direct Wholesale",
        "Same-Day Warehouse Dispatch",
      ],
      ctaEyebrow: "Retail & Distributor Partnership",
      ctaTitle: "Need our full wholesale price list or mixed-carton advice?",
      ctaSubtitle:
        "Connect with our warehouse team on Zalo to receive tier-based wholesale pricing and nationwide freight support.",
      ctaZalo: "Get price list on Zalo",
      ctaCatalog: "Browse full catalog",
    },
    catalog: {
      title: "Wholesale Catalog",
      subtitle:
        "Search by product name or SKU, filter by category and wholesale price range to build your order.",
      searchLabel: "Search product name or SKU",
      searchPlaceholder: "e.g. cookware, PAH-NB01...",
      minPriceLabel: "Min price (VND)",
      maxPriceLabel: "Max price (VND)",
      filterButton: "Apply",
      filterTrigger: "Filters",
      clearFilters: "Clear filters",
      allCategories: "All",
      productsCount: "products",
      sortNewest: "Newest",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      emptyTitle: "No products match your filters",
      emptySubtitle: "Try clearing the price filter or searching another SKU.",
    },
    product: {
      defaultCategory: "Household",
      contactForPrice: "Contact for quote",
      unitLabel: "Unit",
      moqPrefix: "MOQ",
      breadcrumbHome: "Home",
      breadcrumbCatalog: "Wholesale",
      skuLabel: "SKU",
      wholesalePriceLabel: "Wholesale price",
      retailPriceLabel: "Suggested retail",
      moqLabel: "Minimum order (MOQ)",
      unitNameLabel: "Unit",
      packingSpecLabel: "Carton packing",
      zaloButton: "Inquire on Zalo",
      callButton: "Call",
      callShort: "Call",
      messengerButton: "Messenger",
      prefilledLabel: "Pre-filled message",
      copyButton: "Copy",
      copiedButton: "Copied",
      copiedStatusPrefix: "Copied SKU",
      copiedStatusSuffix:
        "to clipboard — paste directly into your Zalo chat.",
      specsTitle: "Technical Specifications",
      specsEmptyPrefix: "Contact us on Zalo for detailed specifications of SKU",
      descriptionTitle: "Product Description",
      descriptionFallback:
        "Wholesale household goods supplied directly from PhucAnHouse warehouse.",
      relatedTitle: "Related Products",
      viewMore: "View more",
      imagePlaceholderNote:
        "Product photo will appear once uploaded by Admin",
      inquiryTemplate:
        "Hello PhucAnbroom, I would like a wholesale quote for SKU {sku} - {name} (MOQ {moq} {unit}).",
      zoomHint: "Click to zoom",
      closeLightbox: "Close preview",
    },
    footer: {
      about:
        "Direct manufacturer and wholesale supplier of kitchenware, food storage, and home tools for retailers and distributors.",
      quickLinksTitle: "Navigation",
      contactTitle: "Warehouse Contact",
      hotlinePrefix: "Hotline",
      zaloLink: "Message on Zalo for price list",
      moqNote: "Wholesale pricing applies per item minimum order quantity (MOQ).",
      mapTitle: "Warehouse Map",
      mapDirections: "Directions",
    },
    quoteCart: {
      buttonLabel: "Quote List",
      addButton: "+ Quote",
      addedButton: "Added",
      addFullButton: "Add to quote list",
      drawerTitle: "Wholesale Quote List",
      drawerSubtitle:
        "Adjust expected quantities and send your entire SKU list to our Zalo team at once.",
      emptyTitle: "Your quote list is empty",
      emptySubtitle:
        "Add wholesale items across the catalog to request a combined quote.",
      browseCatalog: "Browse catalog",
      quantityLabel: "Qty",
      moqHint: "MOQ",
      subtotalLabel: "Estimated subtotal",
      contactPriceNote: "Excludes items marked \"Contact for quote\"",
      itemsCountLabel: "SKUs",
      totalUnitsLabel: "Total units",
      noteLabel: "Additional note (optional)",
      notePlaceholder: "e.g. Freight shipping, quote for 5 cartons...",
      copyAndZaloButton: "Copy list & Open Zalo",
      copyOnlyButton: "Copy list",
      copiedButton: "Copied",
      clearAll: "Clear all",
      removeItem: "Remove item",
      addedToastPrefix: "Added SKU",
      addedToastSuffix: "to your quote list.",
      viewListAction: "View list",
      inquiryHeader: "Hello PhucAnbroom, I would like a wholesale quote for the following items:",
      inquiryNoteLabel: "Note",
    },
    tour: {
      replayLabel: "Quick guide",
      stepOf: "Step",
      skip: "Skip",
      prev: "Back",
      next: "Next",
      finish: "Start browsing",
      steps: [
        {
          title: "Quick search by name or SKU",
          description:
            "Enter a product name or SKU (e.g. PAH-NB01) to look up wholesale specs and carton packing right away.",
        },
        {
          title: "Browse by product category",
          description:
            "Tap any category card in this rotating strip to filter directly to that wholesale product line.",
        },
        {
          title: "Collect multiple SKUs in Quote List",
          description:
            "Instead of inquiring one by one, tap \"Báo giá / Quote\" on any product card to add it to your combined quote list.",
        },
        {
          title: "Adjust quantities & Copy to Zalo",
          description:
            "Open your Quote List here to adjust quantities and copy the entire SKU list into Zalo in a single tap.",
        },
      ],
    },
  },

  zh: {
    nav: {
      home: "首页",
      catalog: "批发目录",
      aboutFactory: "生产工厂",
      contact: "联系我们",
      callWarehouse: "致电仓库",
      demoBanner: "当前显示示例数据（尚未在 .env.local 中配置 Supabase）。",
      menuLabel: "打开导航菜单",
    },
    hero: {
      eyebrow: "源头工厂直供批发",
      headline: "工厂直供洁净家居好物，助力现代门店进货",
      headlineLead: "工厂直供家居好物",
      headlineAccent: "洁净匠心",
      headlineTail: "助力现代门店进货",
      subtitle:
        "直供厨具、食品收纳与家居清洁用品，五层标准外箱包装，批发价透明，支持通过 Zalo 快速获取报价。",
      searchPlaceholder: "按产品名称或 SKU 编号搜索（如：PAH-NB01）...",
      searchButton: "搜索",
      trustShipping: "全国物流配送",
      trustPacking: "五层标准外箱",
      trustDirect: "工厂直供批发价",
      hotlineLabel: "仓库热线",
      qcBadgeValue: "100%",
      qcBadgeLabel: "出厂质检",
    },
    factory: {
      sectionEyebrow: "生产制造与仓储物流",
      sectionTitle: "PhucAnHouse 工厂生产与仓储流程",
      sectionSubtitle:
        "从自主生产线、每批次严格质检到五层防震标准外箱打包，全面保障全国经销商高效进货。",
      prevSlide: "上一张工厂图片",
      nextSlide: "下一张工厂图片",
      slides: [
        {
          title: "生产与组装车间",
          caption: "自有家居用品生产线，严格把控每批次材质与工艺一致性。",
          metric: "全年产能稳定",
          tag: "生产车间",
        },
        {
          title: "100% 品质检验",
          caption: "每款 SKU 出库前均经过耐用性、结构与安全质检。",
          metric: "出厂前 100% 质检",
          tag: "品质把控",
        },
        {
          title: "B2B 标准纸箱包装",
          caption: "五层加厚防震纸箱，适配长途货运与各地经销商批量进货。",
          metric: "五层防震外箱",
          tag: "批发包装",
        },
        {
          title: "成品现货仓库",
          caption: "按 SKU 规范化仓储管理，支持快速确认订单与当日发货。",
          metric: "现货直发全国",
          tag: "仓储物流",
        },
      ],
    },
    home: {
      categoriesTitle: "产品分类",
      categoriesSubtitle: "按品类快速查看批发价与装箱规格。",
      viewAllProducts: "查看全部",
      viewWholesaleQuote: "查看批发报价",
      recentTitle: "精选批发产品",
      recentSubtitle:
        "热门批发单品，公开透明价格与起订量 — 点击查看参数并通过 Zalo 询价。",
      openFullCatalog: "查看完整目录",
      prevProduct: "上一个产品",
      nextProduct: "下一个产品",
      marqueeItems: [
        "304 不锈钢厨具",
        "400°C 高硼硅玻璃",
        "五层防震 B2B 外箱",
        "100% 出厂质检",
        "源头工厂直供价",
        "现货当日极速出库",
      ],
      ctaEyebrow: "经销商与门店合作",
      ctaTitle: "需要完整批发价目表或混批拼箱建议？",
      ctaSubtitle:
        "立即通过 Zalo 联系 PhucAnHouse 仓库团队，获取最新阶梯批发报价及全国物流支持。",
      ctaZalo: "Zalo 获取报价单",
      ctaCatalog: "浏览完整目录",
    },
    catalog: {
      title: "批发产品目录",
      subtitle: "按产品名称或 SKU 搜索，结合分类与价格区间快速筛选采购清单。",
      searchLabel: "搜索产品名称或 SKU",
      searchPlaceholder: "例如：不锈钢锅、PAH-NB01...",
      minPriceLabel: "最低批发价",
      maxPriceLabel: "最高批发价",
      filterButton: "应用",
      filterTrigger: "高级筛选",
      clearFilters: "清除筛选",
      allCategories: "全部",
      productsCount: "款产品",
      sortNewest: "最新上架",
      sortPriceAsc: "批发价：从低到高",
      sortPriceDesc: "批发价：从高到低",
      emptyTitle: "未找到符合条件的产品",
      emptySubtitle: "请尝试清除价格筛选条件或更换 SKU 关键词。",
    },
    product: {
      defaultCategory: "家居用品",
      contactForPrice: "联系询价",
      unitLabel: "单位",
      moqPrefix: "起订量",
      breadcrumbHome: "首页",
      breadcrumbCatalog: "批发目录",
      skuLabel: "SKU 编号",
      wholesalePriceLabel: "参考批发价",
      retailPriceLabel: "建议零售价",
      moqLabel: "最小起订量 (MOQ)",
      unitNameLabel: "计价单位",
      packingSpecLabel: "装箱规格",
      zaloButton: "Zalo 咨询批发价",
      callButton: "致电",
      callShort: "致电",
      messengerButton: "Messenger",
      prefilledLabel: "预设询价内容",
      copyButton: "复制",
      copiedButton: "已复制",
      copiedStatusPrefix: "已复制编号",
      copiedStatusSuffix: "到剪贴板 — 直接粘贴到 Zalo 聊天即可。",
      specsTitle: "技术参数",
      specsEmptyPrefix: "请通过 Zalo 联系获取详细参数，编号：",
      descriptionTitle: "产品介绍",
      descriptionFallback: "PhucAnHouse 仓库直供批发家居日用品。",
      relatedTitle: "同类推荐产品",
      viewMore: "查看更多",
      imagePlaceholderNote: "管理员上传后将显示实物图片",
      inquiryTemplate:
        "您好 PhucAnbroom，我想咨询批发报价：编号 {sku} - {name}（起订量 {moq} {unit}）。",
      zoomHint: "点击放大查看",
      closeLightbox: "关闭预览",
    },
    footer: {
      about:
        "专注厨具、食品收纳与家居日用品的生产与批发直供，服务各大门店、经销商与企业采购。",
      quickLinksTitle: "快速导航",
      contactTitle: "批发仓库联系",
      hotlinePrefix: "热线",
      zaloLink: "通过 Zalo 获取批发价目表",
      moqNote: "批发价格按各单品最小起订量 (MOQ) 执行。",
      mapTitle: "仓库位置",
      mapDirections: "导航前往",
    },
    quoteCart: {
      buttonLabel: "询价单",
      addButton: "+ 询价",
      addedButton: "已添加",
      addFullButton: "加入询价单",
      drawerTitle: "批发询价清单",
      drawerSubtitle: "调整采购数量后，一键复制全部 SKU 清单并通过 Zalo 询价。",
      emptyTitle: "询价清单暂无产品",
      emptySubtitle: "浏览批发目录并将需要报价的单品加入此清单。",
      browseCatalog: "浏览批发目录",
      quantityLabel: "数量",
      moqHint: "起订量",
      subtotalLabel: "预估小计",
      contactPriceNote: "不含“联系询价”单品",
      itemsCountLabel: "SKU 数量",
      totalUnitsLabel: "总件数",
      noteLabel: "补充备注（选填）",
      notePlaceholder: "例如：物流发货、按 5 箱报价...",
      copyAndZaloButton: "复制清单并打开 Zalo",
      copyOnlyButton: "仅复制清单",
      copiedButton: "已复制",
      clearAll: "清空",
      removeItem: "移除产品",
      addedToastPrefix: "已将编号",
      addedToastSuffix: "加入询价单。",
      viewListAction: "查看清单",
      inquiryHeader: "您好 PhucAnbroom，我想咨询以下清单产品的批发报价：",
      inquiryNoteLabel: "备注",
    },
    tour: {
      replayLabel: "使用指南",
      stepOf: "步骤",
      skip: "跳过",
      prev: "上一步",
      next: "下一步",
      finish: "开始浏览",
      steps: [
        {
          title: "按名称或 SKU 快速搜索",
          description:
            "在搜索栏输入产品名称或 SKU（如 PAH-NB01），即可快速查看批发规格与装箱信息。",
        },
        {
          title: "按品类浏览货源",
          description:
            "点击旋转品类卡片，即可筛选查看对应品类的全部批发单品。",
        },
        {
          title: "一键将多款产品加入询价单",
          description:
            "点击产品卡片底部的“+ 询价”按钮，可将多款产品统一加入您的询价清单。",
        },
        {
          title: "调整数量并一键复制发送至 Zalo",
          description:
            "在这里打开询价清单调整数量，点击“复制清单并打开 Zalo”即可一次性发送全部询价。",
        },
      ],
    },
  },
};
