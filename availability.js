/*
 * SATVIEW — Availability & Waiting List
 * عدّل القيم هنا فقط من GitHub.
 * اترك العدد null إذا لم تكن لديك أرقام مؤكدة؛ لن يعرض الموقع رقمًا تقديريًا.
 */
const SATVIEW_AVAILABILITY = {
  enabled: true,

  // اكتب رقمًا صحيحًا بعد التأكد منه، أو اتركه null.
  techniciansAvailable: null,
  waitingOrders: null,

  // رسائل تظهر عندما لا يتم إدخال أرقام مؤكدة.
  techniciansFallback: "يتم التأكيد عند مراجعة الطلب",
  waitingFallback: "تتحدد حسب المنطقة ونوع الخدمة",

  // هذه الحالات تعني أن الخدمة تستقبل طلبات، ولا تعني ضمان وجود فني فوري.
  services: [
    { name: "تركيب وصيانة الدش", status: "open" },
    { name: "كاميرات المراقبة", status: "open" },
    { name: "تعليق الشاشات", status: "open" },
    { name: "تغيير ليدات الشاشات", status: "open" }
  ]
};

(function () {
  if (!SATVIEW_AVAILABILITY.enabled) return;

  const form = document.getElementById("bookingForm");
  if (!form || document.getElementById("satviewAvailability")) return;

  const style = document.createElement("style");
  style.textContent = `
    .sv-availability {
      margin: 20px 0 4px;
      padding: 17px;
      border: 1px solid #dbe4ef;
      border-radius: 18px;
      background: linear-gradient(145deg, #f8fbff, #eef5fc);
      color: #17243b;
      direction: rtl;
    }
    .sv-availability-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 13px;
    }
    .sv-availability-title {
      margin: 0;
      color: #17243b;
      font-size: 1.08rem;
      font-weight: 900;
    }
    .sv-manual-badge {
      flex: 0 0 auto;
      padding: 4px 9px;
      border-radius: 999px;
      background: #e6f2ff;
      color: #1769aa;
      font-size: .72rem;
      font-weight: 800;
    }
    .sv-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 15px;
    }
    .sv-stat {
      min-width: 0;
      padding: 13px 11px;
      border: 1px solid #dce7f3;
      border-radius: 14px;
      background: #fff;
    }
    .sv-stat-label {
      display: block;
      margin-bottom: 7px;
      color: #52627a;
      font-size: .82rem;
      font-weight: 800;
    }
    .sv-stat-value {
      display: block;
      color: #126fc2;
      font-size: 1.22rem;
      font-weight: 900;
      line-height: 1.45;
    }
    .sv-stat-note {
      display: block;
      margin-top: 4px;
      color: #718096;
      font-size: .72rem;
      line-height: 1.6;
    }
    .sv-services-title {
      margin: 0 0 8px;
      color: #263750;
      font-size: .9rem;
      font-weight: 900;
    }
    .sv-service-list {
      display: grid;
      gap: 7px;
    }
    .sv-service-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 11px;
      border: 1px solid #e0e8f1;
      border-radius: 11px;
      background: rgba(255,255,255,.85);
      font-size: .82rem;
      font-weight: 800;
    }
    .sv-service-state {
      flex: 0 0 auto;
      color: #16834a;
      font-size: .75rem;
      font-weight: 900;
    }
    .sv-service-state.is-paused { color: #a66b12; }
    .sv-availability-foot {
      margin: 11px 0 0;
      color: #718096;
      font-size: .72rem;
      line-height: 1.7;
    }
    @media (max-width: 360px) {
      .sv-stats { grid-template-columns: 1fr; }
      .sv-availability-head { align-items: flex-start; flex-direction: column; }
    }
  `;
  document.head.appendChild(style);

  const numberOrFallback = (value, fallback) =>
    Number.isInteger(value) && value >= 0 ? String(value) : fallback;

  const section = document.createElement("section");
  section.id = "satviewAvailability";
  section.className = "sv-availability";
  section.setAttribute("aria-labelledby", "svAvailabilityTitle");

  const services = Array.isArray(SATVIEW_AVAILABILITY.services)
    ? SATVIEW_AVAILABILITY.services
    : [];

  section.innerHTML = `
    <div class="sv-availability-head">
      <h2 class="sv-availability-title" id="svAvailabilityTitle">الفنيون المتاحون وقوائم الانتظار</h2>
      <span class="sv-manual-badge">حالة استقبال الطلبات</span>
    </div>
    <div class="sv-stats">
      <div class="sv-stat">
        <span class="sv-stat-label">الفنيون المتاحون</span>
        <strong class="sv-stat-value">${numberOrFallback(SATVIEW_AVAILABILITY.techniciansAvailable, "حسب تأكيد التوافر")}</strong>
        <span class="sv-stat-note">${SATVIEW_AVAILABILITY.techniciansFallback || ""}</span>
      </div>
      <div class="sv-stat">
        <span class="sv-stat-label">قائمة الانتظار</span>
        <strong class="sv-stat-value">${numberOrFallback(SATVIEW_AVAILABILITY.waitingOrders, "حسب الطلبات")}</strong>
        <span class="sv-stat-note">${SATVIEW_AVAILABILITY.waitingFallback || ""}</span>
      </div>
    </div>
    <h3 class="sv-services-title">حالة استقبال الخدمات</h3>
    <div class="sv-service-list">
      ${services.map(service => {
        const open = service.status === "open";
        return `
          <div class="sv-service-row">
            <span>${String(service.name || "")}</span>
            <span class="sv-service-state ${open ? "" : "is-paused"}">${open ? "● استقبال طلبات" : "● متوقف مؤقتًا"}</span>
          </div>
        `;
      }).join("")}
    </div>
    <p class="sv-availability-foot">يتم تأكيد توافر الفني وموعد الخدمة بعد مراجعة تفاصيل الطلب والمنطقة.</p>
  `;

  form.insertAdjacentElement("afterend", section);
})();
