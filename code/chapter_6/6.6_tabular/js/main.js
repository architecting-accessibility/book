const grid = document.querySelector("#orders-grid");
const selectAllButton = document.querySelector("#select-all"); 
const multiSelectButton = document.querySelector("#multi-select");
const deselectAllButton = document.querySelector("#deselect-all");
const copyButton = document.querySelector("#copy-selection");
const rows = Array.from(
    grid.querySelectorAll("tbody tr")
);
const PAGE_SIZE = 10;

/*
 * Remember where a Shift + Arrow selection started.
 */
let selectionAnchor = null;


function getCells(row) {
    return Array.from(
        row.querySelectorAll("th, td")
    );
}


function getAllCells() {
    return Array.from(
        grid.querySelectorAll("tbody th, tbody td")
    );
}


/*
 * Move keyboard focus to a cell.
 *
 * Only one cell has tabindex="0" at a time.
 */
function focusCell(cell) {
    getAllCells().forEach(function (item) {
        item.tabIndex = -1;
    });

    cell.tabIndex = 0;
    cell.focus();
}


/*
 * Select or unselect one cell.
 */
function setSelected(cell, selected) {
    cell.setAttribute(
        "aria-selected",
        selected ? "true" : "false"
    );
}


/*
 * Remove all current selections.
 */
function clearSelection() {
    getAllCells().forEach(function (cell) {
        setSelected(cell, false);
    });
}


/*
 * Select every cell.
 */
function selectAll() {
    getAllCells().forEach(function (cell) {
        setSelected(cell, true);
    });
}


/*
 * Select every cell in a row.
 */
function selectRow(row) {
    getCells(row).forEach(function (cell) {
        setSelected(cell, true);
    });
}


/*
 * Select every cell in a column.
 */
function selectColumn(columnIndex) {
    rows.forEach(function (row) {
        const cells = getCells(row);

        if (cells[columnIndex]) {
            setSelected(
                cells[columnIndex],
                true
            );
        }
    });
}


/*
 * Find the row and column of a cell.
 */
function getCellPosition(cell) {
    const row = cell.closest("tr");
    const rowIndex = rows.indexOf(row);
    const columnIndex =
        getCells(row).indexOf(cell);

    return {
        rowIndex: rowIndex,
        columnIndex: columnIndex
    };
}


/*
 * Select the rectangular area between
 * two cells.
 */
function selectRange(startCell, endCell) {
    const start =
        getCellPosition(startCell);

    const end =
        getCellPosition(endCell);

    const firstRow = Math.min(
        start.rowIndex,
        end.rowIndex
    );

    const lastRow = Math.max(
        start.rowIndex,
        end.rowIndex
    );

    const firstColumn = Math.min(
        start.columnIndex,
        end.columnIndex
    );

    const lastColumn = Math.max(
        start.columnIndex,
        end.columnIndex
    );

    clearSelection();

    for (
        let rowIndex = firstRow;
        rowIndex <= lastRow;
        rowIndex++
    ) {
        const cells =
            getCells(rows[rowIndex]);

        for (
            let columnIndex = firstColumn;
            columnIndex <= lastColumn;
            columnIndex++
        ) {
            if (cells[columnIndex]) {
                setSelected(
                    cells[columnIndex],
                    true
                );
            }
        }
    }
}

/*
 * Toggle the selection state of a cell without affecting other selected cells.
 */
function toggleSelected(cell) {
    const isSelected =
        cell.getAttribute("aria-selected") === "true";

    setSelected(cell, !isSelected);
}


/*
 * Copy the selected cells as tab-separated text.
 *
 * Tabs separate columns. New lines separate rows. In turn, the data can be pasted into spreadsheet applications.
 */
function copySelectedCells() {
    const selectedCells = Array.from(
        grid.querySelectorAll(
            'tbody [aria-selected="true"]'
        )
    );

    if (selectedCells.length === 0) {
        return;
    }

    const selectedPositions =
        selectedCells.map(function (cell) {
            const position =
                getCellPosition(cell);

            return {
                cell: cell,
                rowIndex:
                    position.rowIndex,
                columnIndex:
                    position.columnIndex
            };
        });


    /*
     * Work out the rectangular area
     * containing all selected cells.
     */
    const firstRow = Math.min(
        ...selectedPositions.map(
            function (item) {
                return item.rowIndex;
            }
        )
    );

    const lastRow = Math.max(
        ...selectedPositions.map(
            function (item) {
                return item.rowIndex;
            }
        )
    );

    const firstColumn = Math.min(
        ...selectedPositions.map(
            function (item) {
                return item.columnIndex;
            }
        )
    );

    const lastColumn = Math.max(
        ...selectedPositions.map(
            function (item) {
                return item.columnIndex;
            }
        )
    );

    const copiedRows = [];


    /*
     * Build the text row by row.
     */
    for (
        let rowIndex = firstRow;
        rowIndex <= lastRow;
        rowIndex++
    ) {
        const rowValues = [];

        const cells =
            getCells(rows[rowIndex]);

        for (
            let columnIndex = firstColumn;
            columnIndex <= lastColumn;
            columnIndex++
        ) {
            const cell =
                cells[columnIndex];

            if (
                cell &&
                cell.getAttribute(
                    "aria-selected"
                ) === "true"
            ) {
                rowValues.push(
                    cell.textContent.trim()
                );
            } else {
                /*
                 * Keep an empty value so that
                 * the copied cells retain their
                 * original positions.
                 */
                rowValues.push("");
            }
        }

        copiedRows.push(
            rowValues.join("\t")
        );
    }

    const text =
        copiedRows.join("\n");

    navigator.clipboard.writeText(text);
}

// Datagrid events
grid.addEventListener(
    "keydown",
    function (event) {
        const cell =
            event.target.closest(
                "tbody th, tbody td"
            );

        if (!cell) {
            return;
        }

        const position =
            getCellPosition(cell);

        const rowIndex =
            position.rowIndex;

        const columnIndex =
            position.columnIndex;

        const row =
            rows[rowIndex];

        const cells =
            getCells(row);

        let nextCell = null;


        /*
         * Ctrl + C or Cmd + C
         *
         * Copy selected cells.
         */
        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "c"
        ) {
            const hasSelection =
                grid.querySelector(
                    'tbody [aria-selected="true"]'
                );

            /*
             * Only override normal copy if
             * the grid has selected cells.
             */
            if (hasSelection) {
                event.preventDefault();

                copySelectedCells();
            }

            return;
        }


        /*
         * Ctrl + A or Cmd + A
         *
         * Select every cell.
         */
        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "a"
        ) {
            event.preventDefault();

            selectAll();

            return;
        }


        /*
         * Ctrl + Space
         *
         * Select the current column.
         */
        if (
            event.ctrlKey &&
            event.key === " "
        ) {
            event.preventDefault();

            selectColumn(columnIndex);

            return;
        }


        /*
         * Shift + Space
         *
         * Select the current row.
         */
        if (
            event.shiftKey &&
            event.key === " "
        ) {
            event.preventDefault();

            selectRow(row);

            return;
        }

        /*
        * Space
        *
        * Toggle the focused cell without affecting
        * other selected cells.
        */
        if (
            event.key === " " &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.shiftKey &&
            !event.altKey
        ) {
            event.preventDefault();

            if (!event.repeat) { //prevents the selection state from repeatedly toggling if the user holds down Space.
                toggleSelected(cell);
                selectionAnchor = null;
            }

            return;
        }

        /*
         * Work out where navigation
         * should go.
         */
        switch (event.key) {
            case "ArrowRight":
                nextCell =
                    cells[columnIndex + 1];
                break;

            case "ArrowLeft":
                nextCell =
                    cells[columnIndex - 1];
                break;

            case "ArrowDown":
                if (rows[rowIndex + 1]) {
                    nextCell =
                        getCells(
                            rows[rowIndex + 1]
                        )[columnIndex];
                }

                break;

            case "ArrowUp":
                if (rows[rowIndex - 1]) {
                    nextCell =
                        getCells(
                            rows[rowIndex - 1]
                        )[columnIndex];
                }

                break;

            case "Home":
                nextCell =
                    cells[0];
                break;

            case "End":
                nextCell =
                    cells[
                        cells.length - 1
                    ];
                break;

            case "PageDown": {
                const newRowIndex =
                    Math.min(
                        rowIndex +
                            PAGE_SIZE,
                        rows.length - 1
                    );

                nextCell =
                    getCells(
                        rows[newRowIndex]
                    )[columnIndex];

                break;
            }

            case "PageUp": {
                const newRowIndex =
                    Math.max(
                        rowIndex -
                            PAGE_SIZE,
                        0
                    );

                nextCell =
                    getCells(
                        rows[newRowIndex]
                    )[columnIndex];

                break;
            }
        }


        /*
         * Ctrl + Home
         *
         * Move to the first cell.
         */
        if (
            event.ctrlKey &&
            event.key === "Home"
        ) {
            nextCell =
                getCells(rows[0])[0];
        }


        /*
         * Ctrl + End
         *
         * Move to the last cell.
         */
        if (
            event.ctrlKey &&
            event.key === "End"
        ) {
            const lastRow =
                rows[
                    rows.length - 1
                ];

            const lastRowCells =
                getCells(lastRow);

            nextCell =
                lastRowCells[
                    lastRowCells.length - 1
                ];
        }


        /*
         * Move focus if a valid destination
         * was found.
         */
        if (nextCell) {
            event.preventDefault();


            /*
             * Shift + Arrow extends the
             * current rectangular selection.
             */
            if (
                event.shiftKey &&
                event.key.startsWith(
                    "Arrow"
                )
            ) {
                if (!selectionAnchor) {
                    selectionAnchor =
                        cell;
                }

                selectRange(
                    selectionAnchor,
                    nextCell
                );
            } else {
                /*
                 * Normal navigation ends the
                 * current range-selection
                 * action.
                 */
                selectionAnchor = null;
            }


            focusCell(nextCell);
        }
    }
);

/*
 * Handle cell, row and column selection.
 *
 * Click: select a cell, row or column.
 * Ctrl/Cmd + click: toggle an individual cell.
 * Shift + click: select a rectangular range.
 */
grid.addEventListener("click", event => {
    const cell = event.target.closest("th, td");

    if (!cell) return;

    const multiSelectEnabled = multiSelectButton.getAttribute("aria-pressed") === "true";

    // Column header: select the entire column.
    if (cell.matches("thead th")) {
        const columnIndex = cell.cellIndex;

        selectColumn(columnIndex);

        const firstCell = getCells(rows[0])[columnIndex];

        if (firstCell) {
            selectionAnchor = firstCell;
            focusCell(firstCell);
        }

        return;
    }

    // Shift + click: select a rectangular range.
    if (event.shiftKey) {
        const anchor =
            selectionAnchor ||
            grid.querySelector('tbody [tabindex="0"]') ||
            cell;

        selectRange(anchor, cell);
        selectionAnchor = anchor;

    // Ctrl / Cmd + click: toggle an individual cell.
    } else if (
        event.ctrlKey || 
        event.metaKey || 
        multiSelectEnabled
    ) 
    {
        toggleSelected(cell);
        selectionAnchor = cell;

    //  Row header: select the entire row.
    } else if (cell.matches("th[scope='row']")) {
        selectRow(cell.closest("tr"));
        selectionAnchor = cell;

    // Normal click: select an individual cell.
    } else {
        clearSelection();
        setSelected(cell, true);
        selectionAnchor = cell;
    }

    focusCell(cell);
});

/* MOUSE: SELECT ALL BUTTON */
selectAllButton.addEventListener("click", function () {
    selectAll();
}); 

/* MOUSE: MULTI-SELECT BUTTON
 * Enable or disable multiple selection
 * without requiring a modifier key.
 */
multiSelectButton.addEventListener("click", () => {
    const isPressed =
        multiSelectButton.getAttribute("aria-pressed") === "true";

    multiSelectButton.setAttribute(
        "aria-pressed",
        String(!isPressed)
    );

    selectionAnchor = null;
});

/* MOUSE: DESELECT ALL BUTTON */
deselectAllButton.addEventListener("click", function () { clearSelection(); selectionAnchor = null; });

/* MOUSE: COPY BUTTON */
copyButton.addEventListener("click", function () {
    copySelectedCells();
});