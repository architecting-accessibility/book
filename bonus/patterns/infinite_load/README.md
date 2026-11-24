# Accessible Load more pattern

An instructional example using native HTML, CSS and vanilla JavaScript, designed to support WCAG 2.2 Level AA. No libraries or frameworks are required.

**Companion example:** [index.html](./index.html)

## Purpose

The Load more pattern allows users to progressively reveal additional results without navigating to a new page. Unlike automatic infinite scrolling, it loads content only when the user explicitly activates a control. Previously loaded results remain available, and users can leave the list or reach the footer without triggering another request.

This approach is particularly useful for search results, product listings and other collections of content. It can accommodate an unknown or effectively unlimited number of results, although this demonstration uses a finite collection of 15 results in batches of five.

## Running the example

Open the HTML file in a browser with JavaScript enabled. Five results are initially present in the HTML. Activate **Load more results** to request another five. The simulated request takes 900 milliseconds. Activate the button again to reach the end of the collection.

To test error recovery, select **Simulate a failure on the next request** before activating the button. The next request fails, the checkbox resets, and the button becomes available for retrying. No existing results are removed.

## Structure and semantics

The example uses native HTML elements wherever possible:

```html
<main>
  <h1 id="top">Search results</h1>
  <p id="count">Showing 5 of 15 results.</p>
  <ol id="results" aria-busy="false">
    <li>
      <h2>Result 1</h2>
      <p>Description of result 1.</p>
    </li>
    <!-- Remaining initial results -->
  </ol>
  <button id="more" type="button" hidden>Load more results</button>
  <p id="status" role="status"></p>
</main>
```

This is an abbreviated extract; the complete example also contains the failure simulation, a `noscript` message and a footer.

- The `main` landmark identifies the principal content.
- The ordered list communicates the collection and its sequence. An unordered list would also be appropriate where order is not meaningful.
- Headings allow users of assistive technology to navigate between results.
- The native button exposes its name, role and keyboard behavior without additional scripting for Enter or Space.
- The button follows the results in DOM order, and additional results are appended to the existing list.
- The status region exists before updates occur and is outside the busy list.

The button is initially hidden and revealed once JavaScript has registered its event handler. Without JavaScript, the initial results remain readable and the demonstration explains its limitation. This is not a complete no-JavaScript fallback for accessing all results.

## Behavior and focus management

| State | Feedback | Focus |
| --- | --- | --- |
| Initial | Showing 5 of 15 results. | Natural document order. |
| Loading | Loading more results... (after 500 ms). Button is marked unavailable. | No scripted movement. |
| Success | Number added and updated total. | First newly added heading, if focus remained on the initiating button. |
| Failure | Could not load more results. Select Load more results to retry. | No scripted movement; button becomes available again. |
| Completion | All results loaded. | First new heading if appropriate; button remains unavailable. |
| User leaves during request | Outcome is still communicated through the status region. | No scripted movement back to the results. |

### Why move focus to the first new result?

New results are inserted above the Load more button. If focus remains on that button, pressing Tab normally continues beyond the newly inserted content. Moving focus to the first new result provides a logical starting point for exploring the new batch.

The first new heading is given `tabindex="-1"` using the JavaScript property `tabIndex`. This enables programmatic focus without adding a sequential tab stop. After the results are appended and their busy state is cleared, the script calls `focus()` on that heading if appropriate.

```js
if (first && moveFocus && document.activeElement === more) {
  first.focus();
}
```

The script records whether the button had DOM focus when activated and cancels the planned move if the button loses focus during the request. This respects users who navigate elsewhere. It cannot reliably detect every movement of a screen reader's virtual cursor, and some browsers do not focus buttons on pointer activation. Test these interactions with real assistive technologies.

WCAG requires a meaningful focus order (2.4.3), not this exact focus-management technique. Moving focus is a pattern-specific design choice. Alternatives may be appropriate if they provide equally predictable access to new content.

## ARIA usage

| Feature | Purpose | Implementation detail |
| --- | --- | --- |
| `role="status"` | Communicates non-urgent loading, success, failure and completion messages without moving focus to the message. | Implicit `aria-live="polite"` and `aria-atomic="true"`. The region is present from the start and its text is updated. |
| `aria-busy` | Indicates that the list is being updated. Assistive technologies may defer processing changes while busy. | Set to `true` before loading and reset to `false` in `finally`, including after errors. |
| `aria-disabled="true"` | Exposes temporary or permanent unavailability of the button. | Does not itself prevent activation or remove focusability. The JavaScript guard prevents repeated requests and the CSS communicates the state visually. |
| `tabindex="-1"` | Allows programmatic focus on the first newly added heading. | Native HTML attribute, not ARIA. Does not add a sequential tab stop. |

### Why use `aria-disabled` instead of `disabled`?

Disabling a focused native button using `disabled` can cause focus loss and removes it from the sequential focus order. The example deliberately keeps the control focusable while loading and after completion. The guard below is essential because `aria-disabled` alone does not suppress clicks or keyboard-generated activation:

```js
if (loading || loaded >= total) return;
```

On recoverable failure or successful loading with more results remaining, the script removes `aria-disabled`. When all results are loaded, it leaves the attribute in place and changes the button text to **All results loaded**. Keeping a permanently unavailable button focusable is a design choice, not a requirement; an alternative can replace or remove it with suitable focus management.

### Why no additional ARIA?

The native button does not need `role="button"` or an `aria-label` repeating its visible name. Native list semantics do not need `role="list"`. This is not a disclosure widget, so `aria-expanded` is inappropriate. `aria-controls` is not required for this pattern. The list is not made a live region, avoiding announcements of every newly inserted item. A native list also does not need author-supplied `aria-posinset` or `aria-setsize` here. `role="feed"` would introduce a different interaction model and is not needed for manual loading.

The recoverable error uses the same polite status region rather than an assertive alert. Explicit live-region attributes repeating the implicit properties of `role="status"` are omitted in this minimal example; verify announcement interoperability in testing.

## Loading, errors and completion

The `getResults()` function simulates an asynchronous server request. The event handler follows this sequence:

1. Reject duplicate activation or requests.
2. Mark the button unavailable and the list busy.
3. Clear the old status and schedule a loading message after 500 milliseconds. This delay avoids announcing very brief requests; it is not a WCAG requirement.
4. Await the request, construct the new items using DOM methods and `textContent`, then append them as a batch using a `DocumentFragment`.
5. Update the visible result count and prepare a success message, or prepare a retry message if an error occurs.
6. Clear the loading timer and busy state in `finally`, restore availability where applicable, manage focus and publish the status message.

Existing results remain in the DOM. The count changes only after successful insertion. Errors are conveyed in text, not solely through color. The example does not automatically retry or start another request when users scroll.

The visible count near the heading is not a separate live region; the status message includes the count so users do not need to navigate back to it. Actual announcement timing and order, particularly when focus also moves, vary across assistive technologies.

## Visual accessibility

The example uses relative typography, a flexible single-column layout, text-based feedback and a visible 3-pixel focus outline. Buttons have a minimum height of 44 CSS pixels; the simulation checkbox is 24 by 24 CSS pixels. The button's height exceeds the general 24-by-24 CSS pixel minimum in WCAG 2.2 criterion 2.5.8 (subject to that criterion's exceptions). The larger size is a usability choice.

There are no fixed-height result containers, animation, automatic scrolling effects or sticky overlays. The status area has a minimum height, not a fixed height, so it can expand with text. Verify contrast, zoom, text spacing, reflow, focus visibility and forced-colors behavior in actual browsers rather than assuming that these CSS choices guarantee conformance.

## Relevant WCAG 2.2 Level A and AA success criteria

The following mapping identifies relevant requirements and how the implementation is intended to address them. It is not a complete page audit or a record of passed tests.

| Success criterion | Level | Application |
| --- | --- | --- |
| 1.3.1 Info and Relationships | A | Native headings, list, controls and associated checkbox label. |
| 1.3.2 Meaningful Sequence | A | Logical DOM order; new results are appended in sequence. |
| 1.4.1 Use of Color | A | Loading, error and completion conveyed using text. |
| 1.4.3 Contrast (Minimum) | AA | Foreground and background colours chosen for readability; verify ratios. |
| 1.4.4 Resize Text | AA | Relative text sizing and flexible containers. |
| 1.4.10 Reflow | AA | Single-column layout designed to reflow without horizontal scrolling. |
| 1.4.11 Non-text Contrast | AA | Control boundaries and focus indicators; verify applicable contrast. |
| 1.4.12 Text Spacing | AA | Text can grow without fixed-height clipping. |
| 2.1.1 Keyboard | A | Native controls are keyboard operable. |
| 2.1.2 No Keyboard Trap | A | Users can navigate away from the control and list. |
| 2.4.2 Page Titled | A | Descriptive document title. |
| 2.4.3 Focus Order | A | Logical order and conditional focus movement to new content. |
| 2.4.4 Link Purpose (In Context) | A | Descriptive Back to top of results link. |
| 2.4.6 Headings and Labels | AA | Descriptive headings and control labels. |
| 2.4.7 Focus Visible | AA | Explicit visible focus styling. |
| 2.4.11 Focus Not Obscured (Minimum) | AA | No author-created overlays obscuring focused controls. |
| 2.5.2 Pointer Cancellation | A | Native click activation rather than a custom pointer-down action. |
| 2.5.3 Label in Name | A | Visible control text is included in accessible names. |
| 2.5.8 Target Size (Minimum) | AA | Control sizing; check all targets and applicable exceptions. |
| 3.1.1 Language of Page | A | `lang="en"` on the root element. |
| 3.2.1 On Focus | A | Focus alone does not trigger loading. |
| 3.2.2 On Input | A | Checkbox selection does not trigger loading; explicit button activation does. |
| 4.1.2 Name, Role, Value | A | Native semantics and exposed unavailable state. |
| 4.1.3 Status Messages | AA | Persistent status region communicates operation outcomes without requiring focus. |

WCAG does not prescribe a Load more button, `aria-busy`, a 500 ms delay or a particular focus target. These are implementation choices supporting the applicable outcomes. Automatic infinite scrolling is not inherently a WCAG failure, but requires additional care, including consideration of 2.2.2 Pause, Stop, Hide where its conditions apply.

## Manual testing checklist

- [ ] Activate Load more with Enter and Space; verify only one request occurs per batch.
- [ ] Verify visible focus on the button, checkbox, footer link and programmatically focused heading.
- [ ] Verify loading, success and completion announcements with a screen reader; check that focus announcements do not suppress essential feedback.
- [ ] Verify the first new heading receives focus when the initiating button retains focus.
- [ ] Read the new items in sequence using screen reader reading commands; test Tab navigation separately (the example results contain no interactive descendants).
- [ ] Move focus to the checkbox or footer during loading; verify the response does not steal focus. Also test virtual-cursor navigation during loading.
- [ ] Rapidly activate the button during loading; verify there are no duplicates.
- [ ] Simulate failure; verify existing results and count are unchanged, the error is visible and announced, and retry works.
- [ ] Reach 15 results; verify the completion message, unavailable state and prevention of further requests.
- [ ] Reach the footer without loading more results and test the Back to top link.
- [ ] Disable JavaScript; verify the initial content and explanatory message remain accessible and the non-functional button is hidden.
- [ ] Test text resize to 200%, reflow at 320 CSS pixels, WCAG text-spacing overrides, contrast, target size and forced-colours mode.
- [ ] Test pointer and touch activation, including browsers that do not focus buttons on click.
- [ ] Test representative combinations such as NVDA with Firefox or Chrome, JAWS with Chrome or Edge, VoiceOver with Safari, and TalkBack with Chrome.

## Adapting the pattern for production

Replace the simulated request with a real data source and remove the failure-simulation controls. Handle timeouts, network errors, invalid responses, empty batches and server-provided end-of-results information. Prevent duplicate items and stale responses. If the total is unknown, report the number currently shown rather than inventing a total. For example: "5 more results loaded. 25 results currently shown."

Provide server-rendered pagination or another usable fallback when appropriate, preserve loaded content and position on return from a result page, and consider performance as the DOM grows. Avoid removing content that users may be reading or interacting with. 

> For genuinely unlimited collections, consider pagination or another navigation mechanism that lets users return to earlier results efficiently.

If automatic infinite scrolling is an explicit requirement, treat it as a distinct pattern. Consider control over automatic loading, access to content after the list, preservation of reading position, and the WAI-ARIA feed pattern where its semantics and interaction model genuinely fit. Do not add `role="feed"` to an ordinary list merely because more items can be loaded.

>The central principle is that users should control when content loads, understand what changed, know where to continue and remain free to leave.

## Conformance and limitations

**Established:** The normative requirements are defined in WCAG 2.2 and WAI-ARIA. The references below explain their application.

**Assessment:** This example is designed to support WCAG 2.2 AA through native semantics, explicit user control, status feedback and conditional focus management. The specific techniques are design recommendations, not additional normative requirements.

**Always test:** Browser and assistive-technology interoperability, visual measurements and full-page WCAG conformance have not been verified across all possible screen reader, browser, and platform combinations. This example should not be described as certified or verified conformant. WCAG conformance applies to complete pages and, where applicable, complete processes, not merely an isolated component.

**Test environment:** This pattern has been tested on Chrome and Firefox using NVDA and Windows Narrator.

## Usability concern with NVDA

NVDA announces "Unavailable" when using `aria-disabled` during loading

### Observed behavior

When activating the Load more button using NVDA, the screen reader may announce "Unavailable" before announcing that additional results are being loaded.

This occurs because the example temporarily applies `aria-disabled="true"` to the button while the asynchronous request is in progress.

```javascript
more.setAttribute('aria-disabled', 'true');
```

This is expected screen reader behavior. NVDA is communicating the change in the accessible state of the button.

### Why this pattern uses `aria-disabled`

Unlike the native HTML `disabled` attribute, `aria-disabled` allows the button to remain focusable while communicating that its action is temporarily unavailable.

This approach:

- Preserves keyboard focus.
- Communicates the unavailable state to assistive technologies.
- Allows the button to become available again once loading has completed.

However, `aria-disabled` does not itself prevent activation. JavaScript must enforce this behavior, as demonstrated by the following guard:

```javascript
if (loading || loaded >= total) return;
```

The original implementation is a legitimate use of ARIA and does not, in itself, constitute a WCAG failure.

### Potential usability issue

Although the announcement is technically correct, "Unavailable" may be confusing when heard immediately after activating the button.

A screen reader user might interpret it as an indication that the requested action has failed or is no longer possible, rather than understanding that it is currently being processed.

The additional announcement may also introduce unnecessary verbosity when combined with the loading and completion messages.

This illustrates an important distinction between technical accessibility conformance and the quality of the accessible user experience.

### Alternative implementation

An alternative approach is to keep the button enabled during loading while preventing duplicate requests through JavaScript.

Remove the following statement from the loading phase:

```javascript
more.setAttribute('aria-disabled', 'true');
```

Retain the JavaScript guard:

```javascript
if (loading || loaded >= total) return;
```

Continue to communicate the loading state through the existing status region and retain `aria-busy` on the results container.

```javascript
loading = true;
results.setAttribute('aria-busy', 'true');
status.textContent = 'Loading more results...';
```

The existing delayed loading announcement may also be retained.

When all available results have been loaded, explicitly apply `aria-disabled` if the button is to remain visible and focusable:

```javascript
if (loaded === total) {
  more.textContent = 'All results loaded';
  more.setAttribute('aria-disabled', 'true');
}
```

Any visual loading-state styling that relies on `aria-disabled` should also be adjusted accordingly.

This approach avoids the temporary "Unavailable" announcement while still preventing duplicate requests and communicating meaningful feedback to the user.

Its trade-off is that the button continues to be presented as enabled while repeated activations are ignored. Clear loading feedback is therefore particularly important for both sighted users and users of assistive technologies.

### Comparison of approaches

| Consideration | Temporary `aria-disabled` | Enabled button with JavaScript guard |
| --- | --- | --- |
| Preserves keyboard focus | Yes | Yes |
| Prevents duplicate requests | Yes, through JavaScript | Yes, through JavaScript |
| Communicates temporary unavailability | Yes | No |
| May announce "Unavailable" during loading | Yes | No |
| Requires accessible loading feedback | Yes | Yes |
| Requires assistive technology testing | Yes | Yes |

### WCAG considerations

WCAG does not prescribe whether a button must be disabled while an asynchronous operation is in progress.

Both approaches can support conformance when implemented correctly. The principal relevant success criteria are:

- [2.1.1 Keyboard (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
- [2.4.3 Focus Order (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)
- [4.1.2 Name, Role, Value (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
- [4.1.3 Status Messages (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

### Recommendation

The original implementation has been retained in this instructional example to demonstrate how `aria-disabled` can communicate temporary unavailability without removing a control from the keyboard focus order.

The alternative implementation is provided as a potential usability improvement, rather than a mandatory WCAG remediation.

The choice between these approaches should be informed by the nature and duration of the operation, the clarity of the feedback provided, and testing with users of assistive technologies.

Screen reader announcements may vary according to the browser, assistive technology, configuration and timing of dynamic updates. Testing should therefore extend beyond a single screen reader and browser combination.

### Further reading

- [WAI-ARIA - aria-disabled](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled)
- [W3C ARIA Authoring Practices - Focusability of disabled controls](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#kbd_disabled_controls)
- [W3C - Understanding Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

>Correct ARIA usage does not automatically guarantee an optimal accessible user experience. Developers should consider not only whether an accessibility state is technically accurate, but also whether communicating that state helps the user understand and complete their task.

## References

- [WCAG 2.2 — normative specification](https://www.w3.org/TR/WCAG22/)
- [Understanding Focus Order (2.4.3)](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)
- [Understanding Status Messages (4.1.3)](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [Understanding Target Size (Minimum) (2.5.8)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [WAI-ARIA 1.2 — normative specification](https://www.w3.org/TR/wai-aria-1.2/)
- [ARIA Authoring Practices — Read Me First](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)
- [ARIA Authoring Practices — Feed Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/feed/)
- [WCAG Made Simple — Accessible Load More Pattern](https://wcagmadesimple.com/blog/accessible-load-more-pattern)
