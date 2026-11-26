# Orca - keyboard cheat sheet

Keyboard only web browsing on Linux (GNOME):
- `Orca` key = `Insert` or `Numpad 0` (desktop), `Caps Lock` (laptop).
- `KP` = numeric keypad.
- Add `Shift` to reverse quick keys.
- Single-letter quick keys require **Browse mode** (structural navigation) to be active.

## Navigation

| Action | Shortcut |
| --- | --- |
| Next / previous focusable item | `Tab` / `Shift+Tab` |
| Heading / specific level | `H` / `1`-`6` |
| Link / landmark | `K` / `M` |
| List / list item | `L` / `I` |
| Table / graphic | `T` / `G` |
| Move between table cells | `Alt+Shift+Arrow` |
| Headings / links list | `Alt+Shift+H` / `Alt+Shift+K` |
| Toggle structural navigation | `Orca+Z` |

## Reading

| Action | Shortcut |
| --- | --- |
| Read continuously | `KP Plus` (desktop); `Orca+Semicolon` (laptop) |
| Where Am I (current control/location) | `KP Enter` (desktop); `Orca+Return` (laptop) |
| Next / previous line | `Down` / `Up` |
| Next / previous word | `Ctrl+Right` / `Ctrl+Left` |
| Next / previous character | `Right` / `Left` |
| Start / end of page | `Ctrl+Home` / `Ctrl+End` |
| Stop speech | `Ctrl` |

## Form interaction

| Action | Shortcut |
| --- | --- |
| Form field / edit field (Browse mode) | `F` / `E` |
| Button / checkbox (Browse mode) | `B` / `X` |
| Radio / combo box (Browse mode) | `R` / `C` |
| Form fields list | `Alt+Shift+F` |
| Toggle Browse / Focus mode | `Orca+A` |
| Enter text | Focus field, switch to Focus mode if needed, type |
| Return to Browse mode | `Orca+A` if needed |
| Next / previous focusable control | `Tab` / `Shift+Tab` |
| Activate link or button | `Enter` (button also `Space`) |
| Toggle checkbox | `Space` |
| Choose radio option | Arrow keys within group |
| Choose native combo option | Arrow keys; `Alt+Down` to open where supported; `Enter` to confirm |

**Check:** Listen for the control name, role, state, value, required status and errors where applicable. Custom widgets may need different keys.

**Sources:** (checked 26 November 2026) 
- [GNOME structural navigation](https://help.gnome.org/orca/commands_structural_navigation.html) 
- [GNOME reading commands](https://help.gnome.org/orca/commands_reading.html) 
- [GNOME Orca modifier](https://help.gnome.org/orca/howto_the_orca_modifier.html)