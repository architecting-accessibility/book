
const results = document.querySelector('#results');
const count = document.querySelector('#count');
const more = document.querySelector('#more');
const status = document.querySelector('#status');
const fail = document.querySelector('#fail');

// Additional search results.
const dogs = [
  {
    name: 'Newfoundland',
    description: 'A small bear that has successfully infiltrated the dog community.'
  },
  {
    name: 'Bichon Frise',
    description: 'A cotton ball with an ambitious social calendar.'
  },
  {
    name: 'Tibetan Mastiff',
    description: 'Requires its own postcode and a dedicated vacuum cleaner.'
  },
  {
    name: 'American Eskimo Dog',
    description: 'A snowball with excellent public relations skills.'
  },
  {
    name: 'Great Pyrenees',
    description: 'A mountain of fluff that occasionally relocates.'
  },
  {
    name: 'Japanese Spitz',
    description: 'Like a Samoyed, but available in a convenient travel size.'
  },
  {
    name: 'Alaskan Malamute',
    description: 'Comes with a lifetime supply of fur. Mainly on your clothes.'
  },
  {
    name: 'Bearded Collie',
    description: 'Has not seen its own feet since puppyhood.'
  },
  {
    name: 'Finnish Lapphund',
    description: 'Designed for Arctic winters. Currently occupying your sofa.'
  },
  {
    name: 'The mysterious neighborhood dog',
    description: 'Breed unknown. Fluff levels exceed the limits of current scientific instruments.'
  }
];

const initialCount = results.children.length;
const total = initialCount + dogs.length;
const batchSize = 5;

let loaded = initialCount;
let loading = false;

// Simulate a server request.
// Replace with a real request in production.
async function getResults(start) {
  const shouldFail = fail.checked;
  fail.checked = false;

  await new Promise(resolve => setTimeout(resolve, 900));

  if (shouldFail) {
    throw new Error('Simulated network error');
  }

  // Adjust the offset to exclude the initial HTML results.
  const offset = start - initialCount;

  return dogs.slice(offset, offset + batchSize);
}

more.addEventListener('click', async () => {

  // Prevent duplicate requests or loading beyond the total.
  if (loading || loaded >= total) return;

  loading = true;

  // Only move focus if the user has not left
  // the initiating control.
  let moveFocus = document.activeElement === more;
  const cancelFocus = () => { moveFocus = false; };

  more.addEventListener('blur', cancelFocus);

  more.setAttribute('aria-disabled', 'true');
  results.setAttribute('aria-busy', 'true');

  status.textContent = '';

  // Avoid unnecessary announcements for fast requests.
  const timer = setTimeout(() => {
    status.textContent = 'Loading more results...';
  }, 500);

  let first = null;
  let message;

  try {
    const batch = await getResults(loaded);
    const fragment = document.createDocumentFragment();

    for (const dog of batch) {
      const item = document.createElement('li');
      const heading = document.createElement('h2');
      const description = document.createElement('p');

      heading.textContent = dog.name;
      description.textContent = dog.description;

      // Make the first new heading programmatically focusable.
      if (!first) {
        first = heading;
        first.tabIndex = -1;
      }

      item.append(heading, description);
      fragment.append(item);
    }

    // Append new results without replacing existing content.
    results.append(fragment);

    loaded += batch.length;

    count.textContent = `Showing ${loaded} of ${total} results.`;

    message = `${batch.length} more results loaded. ${count.textContent}`;

    if (loaded === total) {
      message += ' All results loaded.';
    }

  } catch {
    message = 'Could not load more results. Select Load more results to retry.';

  } finally {
    clearTimeout(timer);

    results.setAttribute('aria-busy', 'false');
    loading = false;

    more.removeEventListener('blur', cancelFocus);

    if (loaded < total) {
      more.removeAttribute('aria-disabled');
    } else {
      more.textContent = 'All results loaded';
    }

    // Move focus to the first new result only if
    // the user has remained on the Load more button.
    if (first && moveFocus && document.activeElement === more) {
      first.focus();
    }

    // Announce the outcome.
    status.textContent = message;
  }
});

// Initialize the result count.
count.textContent = `Showing ${loaded} of ${total} results.`;

// Reveal JavaScript-dependent controls.
more.hidden = false;
document.querySelector('#demo').hidden = false;
