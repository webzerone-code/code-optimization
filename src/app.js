(function () {
  const positions = Array.isArray(window.stakflowData?.positions) ? window.stakflowData.positions : [];
  const activity = Array.isArray(window.stakflowData?.activity) ? window.stakflowData?.activity : [];
  const body = document.getElementById("positions-body");
  const networkFilter = document.getElementById("network-filter");
  const searchInput = document.getElementById("position-search");
  const toast = document.getElementById("toast");

  if(!body)
  {
    console.error("body is empty");
    return;
  }
  if(!networkFilter)
  {
    console.error("networkFilter is empty");
    return;
  }
  if(!searchInput)
  {
    console.error("searchInput is empty");
    return;
  }
  if(!toast)
  {
    console.error("toast is empty");
    return;
  }

  function validatePositions()
  {
    return positions.map((position) => {

      const symbol = DOMPurify.sanitize(typeof position?.symbol === "string" && position.symbol.trim().length > 2  ? position.symbol.trim() : '?');
      const asset = DOMPurify.sanitize(position?.asset ?? "")
      const amount = typeof position?.amount === "number" && Number.isFinite(position?.amount) ? position.amount : 0;
      const network = DOMPurify.sanitize(  position?.network ?? "");
      const priceUsd = typeof position?.priceUsd === "number" && Number.isFinite(position?.priceUsd) ? position.priceUsd : 0;
      const apy = typeof position?.apy=== "number" && Number.isFinite(position?.apy) ? position?.apy : 0;
      const rewardsUsd =  typeof position?.rewardsUsd=== "number" && Number.isFinite(position?.rewardsUsd) ? position?.rewardsUsd : 0;
      const status = DOMPurify.sanitize(position?.status ?? "");
      const id = DOMPurify.sanitize(position?.id ?? "");
      return (
          {
            id: id, asset: asset, symbol: symbol, network: network, amount: amount, priceUsd: priceUsd, apy: apy, rewardsUsd: rewardsUsd, status: status
          }
      )
    })
  }

  function validateActivity()
  {
    return activity.map((item) => {
      const id = DOMPurify.sanitize(item?.id ?? "");
      const title = DOMPurify.sanitize(item?.title ?? "Unknown activity");
      const detail = DOMPurify.sanitize(item?.detail ?? "");
      const amount = DOMPurify.sanitize(item?.amount ?? "");

      const date = new Date(DOMPurify.sanitize(item?.date));
      const formattedDate = Number.isNaN(date.getTime())
          ? "Unknown date"
          : date.toLocaleDateString();

      const type = DOMPurify.sanitize(item?.type ?? "");
      return (
          { id: id, title: title, detail: detail, date: formattedDate, amount: amount, type: type }
      )
    })
  }

  const purified_positions = validatePositions();
  const purified_activities = validateActivity();
  const money = (value) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", minimumFractionDigits: 2
  }).format(value);

  function renderSummary() {
    const totalStaked = purified_positions.reduce((sum, position) => sum + position.amount * position.priceUsd, 0);
    const totalRewards = purified_positions.reduce((sum, position) => sum + position.rewardsUsd, 0);
    const averageApy = purified_positions.length ? purified_positions.reduce((sum, position) => sum + position.apy, 0) / purified_positions.length : 0;

    const total_stack = document.getElementById("total-staked")
    if(total_stack)
      total_stack.textContent = money(totalStaked);
    const total_rewards =  document.getElementById("total-rewards")
    if(total_rewards)
      total_rewards.textContent = money(totalRewards);
    const average_apy = document.getElementById("average-apy")
    if(average_apy)
      average_apy.textContent = `${averageApy.toFixed(2)}%`;
  }

  function renderPositions() {
    const network = networkFilter.value;
    const query = searchInput.value.toLowerCase().trim();
    const filtered = purified_positions.filter((position) => {
      const matchesNetwork = network === "all" || position.network === network;
      const matchesSearch = position.asset.toLowerCase().includes(query) || position.symbol.toLowerCase().includes(query);
      return matchesNetwork && matchesSearch;
    });

    body.innerHTML = filtered.map((position) => `
      <tr>
        <td><div class="asset-cell"><span class="coin-icon">${position.symbol.slice(0, 1)}</span><div><strong>${position.asset}</strong><small>${position.amount} ${position.symbol}</small></div></div></td>
        <td>${position.network}</td>
        <td>${money(position.amount * position.priceUsd)}</td>
        <td>${position.apy.toFixed(2)}%</td>
        <td class="positive">${money(position.rewardsUsd)}</td>
        <td><span class="status status-${position.status.toLowerCase()}">${position.status}</span></td>
        <td><button class="text-button" data-action="unstake" data-id="${position.id}">Unstake</button></td>
      </tr>
    `).join("");

    const empty_state =  document.getElementById("empty-state")
    if(empty_state)
      document.getElementById("empty-state").hidden = filtered.length > 0;
  }

  function renderActivity() {
    const activity_list = document.getElementById("activity-list")
    if(activity_list)
      activity_list.innerHTML = purified_activities.map((item) => `
      <div class="activity-item"><span class="activity-icon">${item.type === "reward" ? "↗" : item.type === "unstake" ? "↘" : "+"}</span>
        <div class="activity-copy"><strong>${item.title}</strong><small>${item.detail} · ${item.date}</small></div>
        <span class="activity-amount">${item.amount}</span>
      </div>
    `).join("");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  body.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const position = purified_positions.find((item) => item.id === button.dataset.id);
    if (!position) return;
    position.status = "Unstaking";
    showToast(`Unstaking requested for ${position.asset}.`);
    renderPositions();
  });

  networkFilter.addEventListener("change", renderPositions);
  searchInput.addEventListener("input", renderPositions);
  const stake_button =  document.getElementById("stake-button")
  if(stake_button)
    stake_button.addEventListener("click", () => showToast("Stake flow is not part of this demo."));
  const menu_toggle =  document.getElementById("menu-toggle")
  const main_nav =  document.getElementById("main-nav")
  if(menu_toggle && main_nav)
    menu_toggle.addEventListener("click", () => {
      main_nav.classList.toggle("open");
    });

  renderSummary();
  renderPositions();
  renderActivity();
})();
