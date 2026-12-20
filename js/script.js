
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("task-form");
    const input = document.getElementById("task-input");
    const taskList = document.getElementById("task-list");

    const filterButtons = document.querySelectorAll(
        ".filters [data-filter]"
    );

    if (!form || !input || !taskList || !window.TaskFlowStorage) {
        console.error("Não foi possível inicializar o TaskFlow.");
        return;
    }

    // Recupera as tarefas salvas.
    let tasks = TaskFlowStorage.loadTasks();

    let currentFilter = "all";

    // Gera um identificador único para cada tarefa.
    function generateId() {
        if (window.crypto && window.crypto.randomUUID) {
            return window.crypto.randomUUID();
        }

        return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    // Salva os dados e atualiza a interface.
    function saveAndRender() {
        const saved = TaskFlowStorage.saveTasks(tasks);

        renderTasks();

        if (!saved) {
            alert("Não foi possível salvar as alterações no navegador.");
        }
    }

    // Retorna as tarefas conforme o filtro selecionado.
    function getFilteredTasks() {
        if (currentFilter === "pending") {
            return tasks.filter(task => !task.completed);
        }

        if (currentFilter === "completed") {
            return tasks.filter(task => task.completed);
        }

        return tasks;
    }

    // Desenha a lista de tarefas na página.
    function renderTasks() {
        taskList.replaceChildren();

        const visibleTasks = getFilteredTasks();

        if (visibleTasks.length === 0) {
            const emptyMessage = document.createElement("li");
            emptyMessage.textContent = "Nenhuma tarefa para exibir.";
            emptyMessage.className = "empty-state";
            taskList.appendChild(emptyMessage);
        }

        visibleTasks.forEach(task => {
            const item = document.createElement("li");
            item.className = "task-item";

            if (task.completed) {
                item.classList.add("is-completed");
            }

            // Checkbox para concluir ou reabrir a tarefa.
            const label = document.createElement("label");
            label.className = "task-label";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;
            checkbox.setAttribute(
                "aria-label",
                `Concluir tarefa: ${task.text}`
            );

            const taskText = document.createElement("span");
            taskText.textContent = task.text;

            label.append(checkbox, taskText);

            checkbox.addEventListener("change", () => {
                tasks = tasks.map(currentTask => {
                    if (currentTask.id === task.id) {
                        return {
                            ...currentTask,
                            completed: checkbox.checked
                        };
                    }

                    return currentTask;
                });

                saveAndRender();
            });

            // Botão para excluir a tarefa.
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Excluir";
            deleteButton.className = "delete-task";

            deleteButton.setAttribute(
                "aria-label",
                `Excluir tarefa: ${task.text}`
            );

            deleteButton.addEventListener("click", () => {
                tasks = tasks.filter(
                    currentTask => currentTask.id !== task.id
                );

                saveAndRender();
            });

            item.append(label, deleteButton);
            taskList.appendChild(item);
        });

        // Atualiza a indicação do filtro selecionado.
        filterButtons.forEach(button => {
            const selected = button.dataset.filter === currentFilter;

            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
    }

    // Cadastra uma nova tarefa.
    form.addEventListener("submit", event => {
        event.preventDefault();

        const text = input.value.trim();

        if (!text) {
            return;
        }

        const newTask = {
            id: generateId(),
            text: text,
            completed: false
        };

        tasks.push(newTask);

        input.value = "";

        saveAndRender();

        input.focus();
    });

    // Configura os filtros da lista.
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            currentFilter = button.dataset.filter;
            renderTasks();
        });
    });

    // Exibe as tarefas ao abrir a página.
    renderTasks();
});
