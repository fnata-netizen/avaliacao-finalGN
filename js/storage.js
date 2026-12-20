
(function () {
    const STORAGE_KEY = "taskflow.tasks";

    // Recupera as tarefas salvas no navegador.
    function loadTasks() {
        try {
            const savedTasks = localStorage.getItem(STORAGE_KEY);

            if (!savedTasks) {
                return [];
            }

            const tasks = JSON.parse(savedTasks);

            if (!Array.isArray(tasks)) {
                return [];
            }

            return tasks.filter(task =>
                task &&
                typeof task.id === "string" &&
                typeof task.text === "string" &&
                typeof task.completed === "boolean"
            );

        } catch (error) {
            console.error("Erro ao recuperar tarefas:", error);
            return [];
        }
    }

    // Salva a lista atualizada no navegador.
    function saveTasks(tasks) {
        try {
            if (!Array.isArray(tasks)) {
                throw new TypeError("A lista de tarefas deve ser um array.");
            }

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(tasks)
            );

            return true;

        } catch (error) {
            console.error("Erro ao salvar tarefas:", error);
            return false;
        }
    }

    // Disponibiliza as funções para o script principal.
    window.TaskFlowStorage = {
        loadTasks,
        saveTasks
    };
})();
