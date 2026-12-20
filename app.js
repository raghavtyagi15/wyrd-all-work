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

function renderTable(items, today, start = 0, end = items.length) {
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
    .slice(start, end)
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

function createFilters(items, people) {
  const container = document.getElementById("filter-groups");

  const filters = {
    priority: ["urgent", "high", "normal", "low"],
    status: Object.keys(STATUS_LABELS),
    client: [...new Set(items.map(item => item.client))],
    brand: [...new Set(items.map(item => item.brand))],
    owners: people.map(person => person.initials),
    type: [...new Set(items.map(item => item.type))]
  };

  const labels = {
    priority: "Priority",
    status: "Status",
    client: "Client",
    brand: "Brand",
    owners: "Owner",
    type: "Type"
  };

  container.innerHTML = Object.entries(filters)
    .map(([key, values]) => {

      const options = values.map(value => {
        let label = value;

        if (key === "status") {
          label = STATUS_LABELS[value];
        }

        if (key === "owners") {
          label = people.find(
            person => person.initials === value
          )?.name || value;
        }

        if (key === "priority") {
          label = value.charAt(0).toUpperCase() + value.slice(1);
        }

        return `
          <label class="filter-option">
            <input type="checkbox"
                   name="${key}"
                   value="${escapeHtml(value)}">
            ${escapeHtml(label)}
          </label>
        `;
      }).join("");

      return `
        <fieldset class="filter-group">
          <legend>${labels[key]}</legend>
          ${options}
        </fieldset>
      `;
    }).join("");
}

function applyAdvancedFilters(items, filters) {
  return items.filter(item => {

    for (const key of Object.keys(filters)) {

      const selected = filters[key];

      if (selected.length === 0) continue;

      if (key === "from") {
        if (item.due < selected[0]) return false;
        continue;
      }

      if (key === "to") {
        if (item.due > selected[0]) return false;
        continue;
      }

      if (key === "owners") {
        const matches = item.owners.some(owner =>
          selected.includes(owner)
        );

        if (!matches) return false;

      } else if (!selected.includes(item[key])) {
        return false;
      }
    }

    return true;
  });
}

async function main() {
  const [workResponse, peopleResponse] = await Promise.all([
    fetch("data/work-items.json"),
    fetch("data/people-and-clients.json")
  ]);
  const filterModal = document.getElementById("filter-modal");
  const closeFilters = document.getElementById("close-filters");

  const { today, items } = await workResponse.json();
  const { people } = await peopleResponse.json();

  if (items.length === 0) {
    document.querySelector(".main").classList.add("is-empty");
    return;
  }

  createFilters(items, people);
  const clients = [...new Set(items.map(item => item.client))];

  document.getElementById("client-links").innerHTML = clients
    .map(client =>
      `<a class="nav-link" href="#">${escapeHtml(client)}</a>`
    )
    .join("");

  const searchInput = document.getElementById("search");
  const filterButtons = document.querySelectorAll(".filter-btn");

  let activeFilter = "all";
  let advancedFilters = {};

  const filterToggle = document.getElementById("filter-toggle");
  const filterPanel = document.getElementById("filter-panel");
  const clearFilters = document.getElementById("clear-filters");
  const filterCount = document.getElementById("filter-count");
  const dateFrom = document.getElementById("date-from");
  const dateTo = document.getElementById("date-to");
  const pager = document.getElementById("pagination");
  const pageSize = document.getElementById("page-size");
  const range = document.getElementById("result-range");
  const previous = document.getElementById("prev-page");
  const next = document.getElementById("next-page");

  let currentPage = 1;
  let matches = [];

  function showPage(page, scroll = false) {
    const size = Number(pageSize.value);
    const total = matches.length;
    const pages = Math.max(1, Math.ceil(total / size));

    currentPage = Math.min(Math.max(1, page), pages);

    const start = (currentPage - 1) * size;
    const end = Math.min(start + size, total);

    pager.hidden = total === 0;

    range.textContent = total
      ? `Showing ${start + 1}–${end} of ${total}`
      : "";

    previous.disabled = currentPage === 1;
    next.disabled = currentPage === pages;

    renderTable(matches, today, start, end);

    if (scroll) {
      document.querySelector(".work-table")
        .scrollIntoView({ block: "start" });
    }
  }

  previous.addEventListener("click", () => {
    showPage(currentPage - 1, true);
  });

  next.addEventListener("click", () => {
    showPage(currentPage + 1, true);
  });

  pageSize.addEventListener("change", () => {
    showPage(1, true);
  });

  function updateView() {
    const searchedItems = searchWork(items, searchInput.value);

    const results = applyAdvancedFilters(
      searchedItems,
      advancedFilters
    );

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

    matches = views[activeFilter];
    showPage(1);
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      updateView();
    });
  });

  function togglePanel(open) {
    if (open) {
      filterModal.showModal();
    } else {
      filterModal.close();
    }

    filterToggle.setAttribute("aria-expanded", open);
  }

  filterToggle.addEventListener("click", () => {
    togglePanel(true);
  });

  closeFilters.addEventListener("click", () => {
    togglePanel(false);
  });

  filterModal.addEventListener("close", () => {
    filterToggle.setAttribute("aria-expanded", "false");

    filterPanel.querySelectorAll('input[type="checkbox"]')
      .forEach(input => {
        input.checked =
          advancedFilters[input.name]?.includes(input.value) ?? false;
      });

    dateFrom.value = advancedFilters.from?.[0] ?? "";
    dateTo.value = advancedFilters.to?.[0] ?? "";

    dateTo.setCustomValidity("");
    updateFilterDependencies();
  });

  filterPanel.addEventListener("submit", event => {
  event.preventDefault();

  if (dateFrom.value && dateTo.value &&
      dateFrom.value > dateTo.value) {
    dateTo.setCustomValidity("End date must be after or equal to start date.");
    dateTo.reportValidity();
    return;
  }

  const formData = new FormData(filterPanel);

    advancedFilters = {
      priority: formData.getAll("priority"),
      status: formData.getAll("status"),
      client: formData.getAll("client"),
      brand: formData.getAll("brand"),
      owners: formData.getAll("owners"),
      type: formData.getAll("type"),
      from: dateFrom.value ? [dateFrom.value] : [],
      to: dateTo.value ? [dateTo.value] : []
    };

    const count = Object.values(advancedFilters)
      .filter(values => values.length > 0).length;

    filterCount.textContent = count ? `(${count})` : "";

    togglePanel(false);
    updateView();
  });

  dateFrom.addEventListener("input", () => {
    dateTo.setCustomValidity("");
  });

  dateTo.addEventListener("input", () => {
    dateTo.setCustomValidity("");
  });

  clearFilters.addEventListener("click", () => {
    filterPanel.reset();
    updateFilterDependencies();
    dateTo.setCustomValidity("");

    advancedFilters = {};
    filterCount.textContent = "";

    updateView();
  });

  filterModal.addEventListener("click", event => {
    if (event.target === filterModal) {
      const rect = filterModal.getBoundingClientRect();

      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        togglePanel(false);
      }
    }
  });

  searchInput.addEventListener("input", updateView);

  function updateFilterDependencies(changedField) {
    const clientInputs = filterPanel.querySelectorAll(
      'input[name="client"]'
    );

    const brandInputs = filterPanel.querySelectorAll(
      'input[name="brand"]'
    );

    const selectedClients = [...clientInputs]
      .filter(input => input.checked)
      .map(input => input.value);

    const selectedBrands = [...brandInputs]
      .filter(input => input.checked)
      .map(input => input.value);

    brandInputs.forEach(input => {
      const isAvailable =
        selectedClients.length === 0 ||
        items.some(item =>
          item.brand === input.value &&
          selectedClients.includes(item.client)
        );

      input.disabled = !input.checked && !isAvailable;
    });

    if (changedField === "client" && selectedClients.length > 0) {
      brandInputs.forEach(input => {
        const matches = items.some(item =>
          item.brand === input.value &&
          selectedClients.includes(item.client)
        );

        if (!matches) input.checked = false;
      });
    }

    if (changedField === "brand" && selectedBrands.length > 0) {
      clientInputs.forEach(input => {
        const matches = items.some(item =>
          item.client === input.value &&
          selectedBrands.includes(item.brand)
        );

        if (!matches) input.checked = false;
      });
    }

    clientInputs.forEach(input => {
      const isAvailable =
        selectedBrands.length === 0 ||
        items.some(item =>
          item.client === input.value &&
          selectedBrands.includes(item.brand)
        );

      input.disabled = !input.checked && !isAvailable;
    });
  }
  filterPanel.addEventListener("change", event => {
    const field = event.target.name;

    if (field === "client" || field === "brand") {
      updateFilterDependencies(field);
      updateFilterDependencies();
    }
  });

  updateView();
}

main();