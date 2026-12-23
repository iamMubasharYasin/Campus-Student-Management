
"use strict";

// API configuration
const apiUrl = "/api/students";

const $ = (id) => document.getElementById(id);

const state = {
    students: [],
    page: 1,
    pageSize: 8,
    editingId: null,
    deletingId: null,
    loaded: false
};

let toastTimer;

/* ========================================
   API REQUEST FUNCTION
======================================== */

async function api(path = "", options = {}) {

    const response = await fetch(apiUrl + path, {
        ...options,
        headers: {
            Accept: "application/json",
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...options.headers
        }
    });

    if (!response.ok) {

        let message = `Request failed (${response.status}).`;
        const body = await response.text();

        try {
            const data = JSON.parse(body);

            message = data.errors
                ? Object.values(data.errors).flat().join(" ")
                : typeof data === "string"
                    ? data
                    : data.detail || data.title || message;

        } catch {
            if (body && !body.startsWith("<")) {
                message = body;
            }
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}

/* ========================================
   HELPER FUNCTIONS
======================================== */

function make(tag, className, value) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (value !== undefined) {
        element.textContent = String(value);
    }

    return element;
}

function notify(message) {

    const box = $("toast");

    box.textContent = message;
    box.hidden = false;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        box.hidden = true;
    }, 3500);
}

function showError(id, message = "") {

    const element = $(id);

    element.textContent = message;
    element.hidden = !message;
}

function setConnection(status) {

    $("connectionDot").className =
        "dot " +
        (status === "Connected"
            ? ""
            : status === "Connecting"
                ? "connecting"
                : "offline");

    $("connectionText").textContent = status;
}

function initials(name) {

    return String(name || "?")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(n => n[0].toUpperCase())
        .join("") || "?";
}

/* ========================================
   GET ALL STUDENTS
======================================== */

async function loadStudents() {

    $("refreshBtn").disabled = true;

    setConnection("Connecting");
    showError("errorBanner");

    try {

        const data = await api();

        if (!Array.isArray(data)) {
            throw new Error(
                "Unexpected response from API."
            );
        }

        state.students = data;
        state.loaded = true;

        setConnection("Connected");

        syncFilters();
        renderStatistics();
        renderTable();

    } catch (error) {

        setConnection("Unavailable");

        showError(
            "errorBanner",
            "Couldn't load student records. " +
            error.message +
            " Make sure the API and MongoDB are running."
        );

        if (!state.loaded) {
            renderTable();
            $("resultText").textContent = "No data loaded";
        }

    } finally {
        $("refreshBtn").disabled = false;
    }
}

/* ========================================
   DASHBOARD STATISTICS
======================================== */

function countBy(field) {

    const counts = new Map();

    for (const student of state.students) {

        const key = String(student[field] ?? "")
            .trim() || "Unspecified";

        counts.set(
            key,
            (counts.get(key) || 0) + 1
        );
    }

    return [...counts.entries()]
        .sort((a, b) =>
            b[1] - a[1] ||
            a[0].localeCompare(b[0])
        );
}

function renderStatistics() {

    if (!state.loaded) return;

    const total = state.students.length;
    const departments = countBy("department");

    $("totalCount").textContent =
        total.toLocaleString();

    $("departmentCount").textContent =
        departments.filter(
            ([name]) => name !== "Unspecified"
        ).length;

    $("semesterCount").textContent =
        new Set(
            state.students.map(s => s.semester)
        ).size;

    $("finalCount").textContent =
        state.students.filter(
            s => Number(s.semester) === 8
        ).length;

    renderDepartmentChart(departments, total);
    renderSemesterChart();
}

/* ========================================
   DEPARTMENT CHART
======================================== */

function renderDepartmentChart(departments, total) {

    const chart = $("departmentChart");

    chart.replaceChildren();

    if (!total) {

        chart.append(
            make("p", "empty-small",
                "No enrollment records yet.")
        );

        return;
    }

    const groups = departments.slice(0, 5);

    if (departments.length > 5) {

        groups.push([
            "Other departments",

            departments.slice(5)
                .reduce((n, d) => n + d[1], 0)
        ]);
    }

    for (const [name, count] of groups) {

        const percentage = count / total * 100;

        const row = make("div", "bar-row");
        const label = make("div", "bar-label");

        label.append(
            make("span", "", name),

            make("span", "",
                count + " · " +
                Math.round(percentage) + "%"
            )
        );

        const track = make("div", "bar-track");
        const fill = make("div", "bar-fill");

        fill.style.width = percentage + "%";

        track.append(fill);
        row.append(label, track);
        chart.append(row);
    }
}

/* ========================================
   SEMESTER CHART
======================================== */

function renderSemesterChart() {

    const chart = $("semesterChart");

    chart.replaceChildren();

    const values = Array.from(
        { length: 8 },

        (_, i) => state.students.filter(
            s => Number(s.semester) === i + 1
        ).length
    );

    const max = Math.max(1, ...values);

    values.forEach((count, i) => {

        const column = make("div", "sem-col");

        const bar = make(
            "div",
            "sem-bar" + (count ? " nonzero" : "")
        );

        bar.style.height =
            (count / max * 115 || 3) + "px";

        column.title =
            "Semester " + (i + 1) +
            ": " + count + " student(s)";

        column.append(
            make("span", "sem-value", count),
            bar,
            make("span", "sem-label", "S" + (i + 1))
        );

        chart.append(column);
    });
}

/* ========================================
   SEARCH & FILTERING
======================================== */

function syncFilters() {

    const departments = countBy("department");

    const semesters = [
        ...new Set(
            state.students.map(
                s => String(s.semester)
            )
        )
    ].sort((a, b) => Number(a) - Number(b));

    const filters = [
        {
            select: $("departmentFilter"),
            items: departments.map(d => d[0]),
            label: "All departments"
        },
        {
            select: $("semesterFilter"),
            items: semesters,
            label: "All semesters"
        }
    ];

    for (const { select, items, label } of filters) {

        const current = select.value;

        select.replaceChildren(
            new Option(label, "")
        );

        for (const item of items) {
            select.add(new Option(item, item));
        }

        if (items.includes(current)) {
            select.value = current;
        }
    }

    $("departmentOptions").replaceChildren();

    departments.forEach(([name]) => {

        if (name !== "Unspecified") {
            $("departmentOptions")
                .append(new Option(name));
        }
    });
}

function filteredStudents() {

    const search = $("searchInput")
        .value.toLowerCase().trim();

    const department = $("departmentFilter").value;
    const semester = $("semesterFilter").value;

    return state.students.filter(s =>

        (
            !search ||

            [s.name, s.email, s.rollNumber].some(
                v => String(v ?? "")
                    .toLowerCase()
                    .includes(search)
            )
        )

        &&

        (
            !department ||

            (String(s.department ?? "").trim()
                || "Unspecified") === department
        )

        &&

        (
            !semester ||
            String(s.semester) === semester
        )
    );
}

/* ========================================
   RENDER STUDENT TABLE
======================================== */

function actionButton(label, className, handler) {

    const button = make(
        "button",
        "row-action " + className,
        label
    );

    button.type = "button";

    button.addEventListener("click", handler);

    return button;
}

function renderTable() {

    const tbody = $("studentsBody");

    tbody.replaceChildren();

    if (!state.loaded) {

        const tr = make("tr");

        const td = make(
            "td", "empty",
            "Unable to load student records."
        );

        td.colSpan = 5;

        tr.append(td);
        tbody.append(tr);

        return;
    }

    const list = filteredStudents();

    const pages = Math.max(
        1,
        Math.ceil(list.length / state.pageSize)
    );

    state.page = Math.min(state.page, pages);

    const start =
        (state.page - 1) * state.pageSize;

    const visible =
        list.slice(start, start + state.pageSize);

    if (!visible.length) {

        const row = make("tr");

        const cell = make(
            "td", "empty",

            state.students.length
                ? "No students match your filters."
                : "No students yet. Add a student."
        );

        cell.colSpan = 5;

        row.append(cell);
        tbody.append(row);
    }

    for (const student of visible) {

        const row = make("tr");
        const nameCell = make("td");

        const profile = make(
            "div", "student-cell"
        );

        const info = make("div");

        info.append(

            make(
                "span",
                "student-name",
                student.name || "Unnamed"
            ),

            make(
                "span",
                "student-email",
                student.email || "—"
            )
        );

        profile.append(
            make("span", "avatar",
                initials(student.name)),
            info
        );

        nameCell.append(profile);

        const roll = make(
            "td", "",
            student.rollNumber || "—"
        );

        const department = make(
            "td", "department-text",
            student.department || "—"
        );

        const semester = make("td");

        semester.append(

            make(
                "span",
                "semester-badge",
                "Semester " + (student.semester ?? "—")
            )
        );

        const actionCell = make("td");

        const actions = make(
            "div", "row-actions"
        );

        actions.append(

            actionButton(
                "Edit", "",
                () => openEdit(student.id)
            ),

            actionButton(
                "Delete", "delete",
                () => openDelete(student)
            )
        );

        actionCell.append(actions);

        row.append(
            nameCell,
            roll,
            department,
            semester,
            actionCell
        );

        tbody.append(row);
    }

    $("recordCount").textContent =
        state.students.length + " records";

    $("resultText").textContent =
        list.length

            ? "Showing " + (start + 1) +
            "–" + (start + visible.length) +
            " of " + list.length + " students"

            : "0 matching students";

    $("pageText").textContent =
        state.page + " / " + pages;

    $("prevBtn").disabled = state.page === 1;
    $("nextBtn").disabled = state.page === pages;
}

/* ========================================
   ADD STUDENT MODAL
======================================== */

function openCreate() {

    state.editingId = null;

    $("studentForm").reset();

    $("formTitle").textContent = "Add student";
    $("saveBtn").textContent = "Save student";

    showError("formError");

    $("studentDialog").showModal();
}

/* ========================================
   GET STUDENT BY ID
======================================== */

async function openEdit(id) {

    try {

        const student = await api(
            "/" + encodeURIComponent(id)
        );

        state.editingId = id;

        $("studentForm").reset();

        for (const field of [
            "name",
            "email",
            "department",
            "rollNumber",
            "semester"
        ]) {

            $(field).value = student[field] ?? "";
        }

        $("formTitle").textContent = "Edit student";
        $("saveBtn").textContent = "Save changes";

        showError("formError");

        if (!$("studentDialog").open) {
            $("studentDialog").showModal();
        }

    } catch (error) {

        notify(
            "Couldn't open student: " +
            error.message
        );
    }
}

/* ========================================
   POST & PUT API
======================================== */

$("studentForm").addEventListener(

    "submit",

    async event => {

        event.preventDefault();

        if (!$("studentForm").reportValidity()) {
            return;
        }

        showError("formError");

        const form = new FormData(
            $("studentForm")
        );

        const student = {

            name: form.get("name").trim(),

            email: form.get("email").trim(),

            department: form.get("department").trim(),

            rollNumber: form.get("rollNumber").trim(),

            semester: Number(form.get("semester"))
        };

        if (!student.name ||
            !student.department ||
            !student.rollNumber) {

            showError(
                "formError",
                "Please complete all fields."
            );

            return;
        }

        const editing =
            state.editingId !== null;

        $("saveBtn").disabled = true;

        try {

            const path = editing

                ? "/" + encodeURIComponent(
                    state.editingId
                )

                : "";

            await api(path, {

                method: editing ? "PUT" : "POST",

                body: JSON.stringify(student)

            });

            $("studentDialog").close();

            notify(
                editing

                    ? "Student updated successfully."

                    : "Student added successfully."
            );

            state.page = 1;

            await loadStudents();

        } catch (error) {

            showError(
                "formError",
                error.message
            );

        } finally {

            $("saveBtn").disabled = false;
        }
    }
);

/* ========================================
   DELETE API
======================================== */

function openDelete(student) {

    state.deletingId = student.id;

    $("deleteMessage").textContent =

        'Delete "' +
        (student.name || "this student") +
        '"? This action cannot be undone.';

    showError("deleteError");

    $("deleteDialog").showModal();
}

$("confirmDeleteBtn").addEventListener(

    "click",

    async () => {

        if (!state.deletingId) return;

        $("confirmDeleteBtn").disabled = true;

        showError("deleteError");

        try {

            await api(

                "/" + encodeURIComponent(
                    state.deletingId
                ),

                { method: "DELETE" }
            );

            $("deleteDialog").close();

            notify("Student deleted successfully.");

            await loadStudents();

        } catch (error) {

            showError(
                "deleteError",
                error.message
            );

        } finally {

            $("confirmDeleteBtn").disabled = false;
        }
    }
);

/* ========================================
   BUTTON EVENT LISTENERS
======================================== */

$("addBtn").addEventListener(
    "click", openCreate
);

$("refreshBtn").addEventListener(
    "click", loadStudents
);

$("closeFormBtn").addEventListener(
    "click",
    () => $("studentDialog").close()
);

$("cancelBtn").addEventListener(
    "click",
    () => $("studentDialog").close()
);

$("cancelDeleteBtn").addEventListener(
    "click",
    () => $("deleteDialog").close()
);

/* ========================================
   FILTER EVENTS
======================================== */

[
    "searchInput",
    "departmentFilter",
    "semesterFilter"

].forEach(id => {

    $(id).addEventListener(

        id === "searchInput" ? "input" : "change",

        () => {

            state.page = 1;

            renderTable();
        }
    );
});

/* ========================================
   PAGINATION
======================================== */

$("prevBtn").addEventListener("click", () => {

    state.page--;

    renderTable();
});

$("nextBtn").addEventListener("click", () => {

    state.page++;

    renderTable();
});

/* ========================================
   MOBILE SIDEBAR
======================================== */

function closeSidebar() {

    $("sidebar").classList.remove("open");

    $("menuBtn").setAttribute(
        "aria-expanded", "false"
    );

    $("overlay").hidden = true;
}

$("menuBtn").addEventListener("click", () => {

    const open =
        $("sidebar").classList.toggle("open");

    $("menuBtn").setAttribute(
        "aria-expanded",
        String(open)
    );

    $("overlay").hidden = !open;
});

$("overlay").addEventListener(
    "click", closeSidebar
);

document.querySelectorAll(".nav-link")
    .forEach(link => {

        link.addEventListener("click", () => {

            document.querySelectorAll(".nav-link")
                .forEach(item =>
                    item.classList.remove("active")
                );

            link.classList.add("active");

            closeSidebar();
        });
    });

/* ========================================
   DARK MODE
======================================== */

$("themeBtn").addEventListener("click", () => {

    const dark =
        document.documentElement.dataset.theme
        !== "dark";

    document.documentElement.dataset.theme =
        dark ? "dark" : "light";

    try {

        localStorage.setItem(
            "campus-theme",
            dark ? "dark" : "light"
        );

    } catch { }
});

try {

    document.documentElement.dataset.theme =

        localStorage.getItem("campus-theme")
        || "light";

} catch { }

/* ========================================
   INITIALIZE APPLICATION
======================================== */

loadStudents();
