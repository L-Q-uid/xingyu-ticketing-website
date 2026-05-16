const events = [
  {
    id: "aurora-live",
    title: "极光之声巡回演唱会",
    type: "演唱会",
    city: "上海",
    venue: "梅赛德斯-奔驰文化中心",
    date: "06月21日 周日",
    description: "沉浸式舞台、现场弦乐和电子声场融合的年度巡演上海站。",
    stock: 286,
    tiers: [
      { name: "看台票", note: "视野稳定", price: 280 },
      { name: "内场票", note: "近距离观演", price: 680 },
      { name: "VIP 套票", note: "提前入场", price: 1280 },
    ],
  },
  {
    id: "city-theater",
    title: "午夜电车剧场版",
    type: "戏剧",
    city: "北京",
    venue: "保利剧院",
    date: "06月28日 周日",
    description: "黑色幽默与都市悬疑交错，适合喜欢强情节舞台作品的观众。",
    stock: 94,
    tiers: [
      { name: "二层座", note: "舒适观演", price: 180 },
      { name: "一层座", note: "中央视角", price: 380 },
      { name: "前排座", note: "限量席位", price: 580 },
    ],
  },
  {
    id: "final-match",
    title: "城市冠军篮球夜",
    type: "体育",
    city: "广州",
    venue: "广州体育馆",
    date: "07月04日 周六",
    description: "全明星表演赛与冠军挑战赛同场，现场互动环节密集。",
    stock: 438,
    tiers: [
      { name: "上层看台", note: "家庭友好", price: 160 },
      { name: "下层看台", note: "球场近景", price: 360 },
      { name: "场边席", note: "最佳氛围", price: 980 },
    ],
  },
  {
    id: "future-expo",
    title: "未来城市互动展",
    type: "展览",
    city: "成都",
    venue: "成都当代影像馆",
    date: "07月12日 周日",
    description: "用光影、声音和数据装置呈现未来交通、居住与公共空间。",
    stock: 612,
    tiers: [
      { name: "单人票", note: "当日入场", price: 88 },
      { name: "双人票", note: "同行优惠", price: 158 },
      { name: "策展导览", note: "含讲解", price: 238 },
    ],
  },
];

const state = {
  selectedEvent: events[0],
  selectedTier: events[0].tiers[1],
  quantity: 1,
};

const eventsGrid = document.querySelector("#eventsGrid");
const keywordInput = document.querySelector("#keywordInput");
const cityFilter = document.querySelector("#cityFilter");
const typeFilter = document.querySelector("#typeFilter");
const selectedEvent = document.querySelector("#selectedEvent");
const ticketOptions = document.querySelector("#ticketOptions");
const quantityOutput = document.querySelector("#quantityOutput");
const totalPrice = document.querySelector("#totalPrice");
const orderMessage = document.querySelector("#orderMessage");

function formatPrice(price) {
  return `¥${price.toLocaleString("zh-CN")}`;
}

function renderEvents() {
  const keyword = keywordInput.value.trim().toLowerCase();
  const city = cityFilter.value;
  const type = typeFilter.value;

  const filtered = events.filter((event) => {
    const text = `${event.title}${event.venue}${event.city}`.toLowerCase();
    return (city === "all" || event.city === city) && (type === "all" || event.type === type) && text.includes(keyword);
  });

  eventsGrid.innerHTML = filtered
    .map((event) => {
      const minPrice = Math.min(...event.tiers.map((tier) => tier.price));
      const activeClass = event.id === state.selectedEvent.id ? " is-active" : "";
      return `
        <article class="event-card${activeClass}">
          <div class="event-topline">
            <span class="event-type">${event.type}</span>
            <span class="event-date">${event.date}</span>
          </div>
          <h3>${event.title}</h3>
          <p>${event.description}</p>
          <div class="event-meta">
            <span>${event.city} · ${event.venue}</span>
          </div>
          <div class="status-row">
            <span>余票 ${event.stock} 张</span>
            <strong class="event-price">${formatPrice(minPrice)} 起</strong>
          </div>
          <button class="choose-button" type="button" data-event-id="${event.id}">选择此场</button>
        </article>
      `;
    })
    .join("");

  if (filtered.length === 0) {
    eventsGrid.innerHTML = '<p class="empty-state">没有找到匹配的活动，请调整筛选条件。</p>';
  }
}

function renderBooking() {
  selectedEvent.innerHTML = `
    <strong>${state.selectedEvent.title}</strong>
    <span>${state.selectedEvent.city} · ${state.selectedEvent.venue} · ${state.selectedEvent.date}</span>
  `;

  ticketOptions.innerHTML = `
    <legend>票型</legend>
    ${state.selectedEvent.tiers
      .map(
        (tier) => `
          <label class="ticket-choice">
            <input type="radio" name="ticketTier" value="${tier.name}" ${tier.name === state.selectedTier.name ? "checked" : ""} />
            <span>
              <strong>${tier.name}</strong><br />
              <small>${tier.note}</small>
            </span>
            <strong>${formatPrice(tier.price)}</strong>
          </label>
        `,
      )
      .join("")}
  `;

  quantityOutput.textContent = state.quantity;
  totalPrice.textContent = formatPrice(state.selectedTier.price * state.quantity);
}

function chooseEvent(eventId) {
  const nextEvent = events.find((event) => event.id === eventId);
  if (!nextEvent) return;
  state.selectedEvent = nextEvent;
  state.selectedTier = nextEvent.tiers[0];
  state.quantity = 1;
  orderMessage.textContent = "";
  renderEvents();
  renderBooking();
  document.querySelector("#booking").scrollIntoView({ behavior: "smooth", block: "start" });
}

eventsGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-event-id]");
  if (button) chooseEvent(button.dataset.eventId);
});

ticketOptions.addEventListener("change", (event) => {
  const tier = state.selectedEvent.tiers.find((item) => item.name === event.target.value);
  if (tier) {
    state.selectedTier = tier;
    orderMessage.textContent = "";
    renderBooking();
  }
});

document.querySelector("#decreaseQty").addEventListener("click", () => {
  state.quantity = Math.max(1, state.quantity - 1);
  orderMessage.textContent = "";
  renderBooking();
});

document.querySelector("#increaseQty").addEventListener("click", () => {
  state.quantity = Math.min(8, state.quantity + 1);
  orderMessage.textContent = "";
  renderBooking();
});

[keywordInput, cityFilter, typeFilter].forEach((control) => {
  control.addEventListener("input", renderEvents);
});

document.querySelector("#checkoutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const name = formData.get("name");
  const orderNumber = `XY${Date.now().toString().slice(-8)}`;
  orderMessage.textContent = `${name}，订单 ${orderNumber} 已生成：${state.selectedEvent.title}，${state.selectedTier.name} × ${state.quantity}。`;
});

renderEvents();
renderBooking();
