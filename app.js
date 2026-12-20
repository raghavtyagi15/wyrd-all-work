// Renders the "All work" page from data/work-items.json.
// This is the starting point of the assignment: change anything you like.

const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function renderRow(item, today) {
  const done = item.status === "done";
  const overdue = !done && item.due < today;
  return `
    <tr class="${done ? "is-done" : ""}">
      <td class="id">${escapeHtml(item.id)}</td>
      <td class="title">${escapeHtml(item.title)}</td>
      <td class="client">${escapeHtml(item.client)}</td>
      <td class="brand-cell">${escapeHtml(item.brand)}</td>
      <td class="type">${escapeHtml(item.type)}</td>
      <td><span class="status ${item.status === "todo" ? "todo" : done ? "done" : ""}">${STATUS_LABELS[item.status]}</span></td>
      <td><span class="priority ${item.priority}">${escapeHtml(item.priority)}</span></td>
      <td class="owners">${item.owners.map(escapeHtml).join(" · ")}</td>
      <td class="due ${overdue ? "is-overdue" : ""}">${formatDue(item.due)}</td>
    </tr>`;
}

function renderTable(items, today) {
  const rows = document.getElementById("rows");
  const subtitle = document.getElementById("subtitle");

  const clients = new Set(items.map(item => item.client));

  subtitle.textContent =
    `${items.length} ${items.length === 1 ? "item" : "items"} across ` +
    `${clients.size} ${clients.size === 1 ? "client" : "clients"}`;

  if (items.length === 0) {
    rows.innerHTML = `
      <tr>
        <td colspan="9" class="empty-message">
          No matching assignments found.
        </td>
      </tr>
    `;
    return;
  }

  rows.innerHTML = items
    .map(item => renderRow(item, today))
    .join("");
}


function searchWork(items, query) {
  const searchTerm = query.trim().toLowerCase();

  return items.filter(item =>
    item.id.toLowerCase().includes(searchTerm) ||
    item.title.toLowerCase().includes(searchTerm) ||
    item.client.toLowerCase().includes(searchTerm) ||
    item.brand.toLowerCase().includes(searchTerm)
  );
}

function getTimeline(item, today) {
  if (item.status === "done") {
    return "completed";
  }

  if (item.due < today) {
    return "overdue";
  }

  if (item.due === today) {
    return "today";
  }

  return "upcoming";
}

async function main() {
  const res = await fetch("data/work-items.json");
  const { today, items } = await res.json();

  const clients = [...new Set(items.map(item => item.client))];

  document.getElementById("client-links").innerHTML = clients
    .map(client =>
      `<a class="nav-link" href="#">${escapeHtml(client)}</a>`
    )
    .join("");

  
  
  const searchInput = document.getElementById("search");
  const filterButtons = document.querySelectorAll(".filter-btn");

    let activeFilter = "all";

  function updateView() {
    const results = searchWork(items, searchInput.value);

    const views = {
      all: results,

      overdue: results.filter(
        item => getTimeline(item, today) === "overdue"
      ),

      blocked: results.filter(
        item => item.status === "blocked"
      ),

      today: results.filter(
        item => getTimeline(item, today) === "today"
      ),

      upcoming: results.filter(
        item => getTimeline(item, today) === "upcoming"
      ),

      completed: results.filter(
        item => item.status === "done"
      )
    };

    filterButtons.forEach(button => {
      const filter = button.dataset.filter;
      const isActive = filter === activeFilter;

      button.querySelector(".filter-count").textContent =
        views[filter].length;

      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", isActive);
    });

    renderTable(views[activeFilter], today);
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      updateView();
    });
  });

  searchInput.addEventListener("input", updateView);

  updateView();
}

main();