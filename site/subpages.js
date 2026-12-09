const pageParams = new URLSearchParams(location.search);

function setupEvents(filterBar) {
  const filters = [...filterBar.querySelectorAll('[data-filter]')];
  const nextSection = document.getElementById('next-event');
  const upcoming = document.getElementById('upcoming-events');
  const past = document.getElementById('past-events');
  const upcomingEmpty = document.getElementById('upcoming-empty');
  const pastEmpty = document.getElementById('past-empty');
  const results = document.getElementById('event-results');
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Helsinki',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  // Upcoming events are in ascending order, so prepend each expired one to the archive.
  for (const event of [...upcoming.children]) {
    if (event.querySelector('time').dateTime < today) past.prepend(event);
  }

  const nextEvent = upcoming.firstElementChild;
  if (nextEvent) {
    nextSection.append(nextEvent);
    nextSection.hidden = false;
  }
  upcomingEmpty.textContent = nextEvent
    ? 'No other upcoming events match this filter.'
    : 'No upcoming events are scheduled.';

  function applyFilter(category) {
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }

    const counts = [upcoming, past].map(list => {
      let count = 0;
      for (const event of list.children) {
        event.hidden = category !== 'All' && event.dataset.category !== category;
        if (!event.hidden) count += 1;
      }
      return count;
    });

    const [upcomingCount, pastCount] = counts;
    upcomingEmpty.hidden = upcomingCount > 0;
    pastEmpty.hidden = pastCount > 0;
    results.textContent = `${upcomingCount}${nextEvent ? ' more' : ''} upcoming, ${pastCount} past`;
  }

  filterBar.hidden = false;
  const requested = pageParams.get('type');
  const requestedCategory = requested === 'LUMA Keynote Nights' ? 'After Hours' : requested;
  const selected = filters.find(button => button.dataset.filter === requestedCategory);
  const target = document.getElementById(location.hash.slice(1));
  const linkedCategory = target?.matches('#upcoming-events > .event-card, #past-events > .event-card')
    ? target.dataset.category
    : null;
  const category = selected?.dataset.filter ?? 'All';
  applyFilter(linkedCategory && category !== 'All' ? linkedCategory : category);

  for (const button of filters) {
    button.addEventListener('click', () => {
      const url = new URL(location.href);
      url.hash = '';
      if (button.dataset.filter === 'All') url.searchParams.delete('type');
      else url.searchParams.set('type', button.dataset.filter);
      history.replaceState(null, '', url);
      applyFilter(button.dataset.filter);
    });
  }
}

function setupJobBoard(form) {
  const jobs = [...document.querySelectorAll('.job')];
  const search = document.getElementById('job-search');
  const type = document.getElementById('job-type');
  const location = document.getElementById('job-location');
  const count = document.getElementById('job-count');
  const empty = document.getElementById('jobs-empty');

  function filterJobs() {
    const query = search.value.trim().toLowerCase();
    let matches = 0;
    for (const job of jobs) {
      const matchesSearch = job.firstElementChild.textContent.toLowerCase().includes(query);
      const matchesType = !type.value || job.dataset.jobType === type.value;
      const matchesLocation = !location.value || job.dataset.location === location.value;
      job.hidden = !(matchesSearch && matchesType && matchesLocation);
      if (!job.hidden) matches += 1;
    }
    count.textContent = `${matches} ${matches === 1 ? 'opportunity' : 'opportunities'}`;
    empty.hidden = matches !== 0;
  }

  form.hidden = false;
  form.addEventListener('input', filterJobs);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => requestAnimationFrame(filterJobs));
  filterJobs();
}

function setContactContext(topic) {
  const requested = pageParams.get('topic');
  if (![...topic.options].some(option => option.value === requested)) return;

  topic.value = requested;
  const message = document.getElementById('message');
  const event = pageParams.get('event')?.trim().slice(0, 160);
  const role = pageParams.get('role')?.trim().slice(0, 160);

  if (requested === 'Event registration' && event) {
    message.value = `I'd like to request a spot at ${event}.`;
  }
  if (requested === 'Join the community' && role) {
    message.value = `I'm interested in the ${role} role.`;
  }
}

const eventFilters = document.querySelector('.event-filters');
if (eventFilters) setupEvents(eventFilters);

const jobFilters = document.getElementById('job-filters');
if (jobFilters) setupJobBoard(jobFilters);

const contactTopic = document.getElementById('topic');
if (contactTopic) setContactContext(contactTopic);
