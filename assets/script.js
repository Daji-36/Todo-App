
document.addEventListener('DOMContentLoaded', () => {
    //Lấy các phần tử từ DOM
    //Các phần tử này sẽ được sử dụng để thêm công việc mới vào danh sách
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('btn-add-task');
    const taskList = document.getElementById('task-list');
    const emptyImg = document.querySelector('.empty-img');
    const todoContainer = document.querySelector('.todos-container');
    const progressBar = document.getElementById('progress');
    const progressNumber = document.getElementById('numbers');




    //Logic hàm toggleEmptyState
    // Hàm này sẽ hiển thị hoặc ẩn hình ảnh khi không có công việc nào trong danh sách
    const toggleEmptyState = () => {
        //Kiểm tra xem danh sách công việc có rỗng hay không
        emptyImg.style.display = taskList.children.length === 0 ? 'block' : 'none';
        //Logic này sẽ hiển thị hình ảnh nếu danh sách công việc rỗng, ngược lại sẽ ẩn hình ảnh
        // Nếu danh sách công việc có ít nhất một mục, hình ảnh sẽ bị ẩn  
        
        //Cập nhật trạng thái rỗng của danh sách công việc
        //Nếu danh sách công việc có ít nhất một mục, todoContainer sẽ có chiều rộng
        todoContainer.style.width = taskList.children.length > 0 ? '100%' : '50%';
    }

    //Hàm update progress
    const updateProgress = (checkCompletion = true) => {
        const totalTasks = taskList.children.length;
        const completedTasks = taskList.querySelectorAll('.task-checkbox:checked').length;
        //Cập nhật thanh tiến độ
        progressBar.style.width = totalTasks ? `${(completedTasks / totalTasks) * 100}%` : '0%';
        //Cập nhật số lượng công việc đã hoàn thành
        progressNumber.textContent = `${completedTasks} / ${totalTasks}`;

        if(checkCompletion && completedTasks === totalTasks) {
            //Nếu tất cả công việc đã hoàn thành, hiển thị hiệu ứng confetti
            confettiEffect();
        }
    }
    //Lấy danh sách công việc từ Local Storage khi trang được tải
    const saveTasksToLocalStorage = () => {
        const tasks = Array.from(taskList.querySelectorAll('li')).map(li => ({
            text: li.querySelector('span').textContent,
            completed: li.querySelector('.task-checkbox').checked
        }));
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    //Hàm này sẽ được gọi khi trang được tải
    //Nó sẽ lấy danh sách công việc từ Local Storage và hiển thị chúng trong
    const loadTasksFromLocalStorage = () => {
        const saveTasks = JSON.parse(localStorage.getItem('tasks')) || []; // Lấy danh sách công việc từ Local Storage

        saveTasks.forEach(({text, completed}) => {
            addTask(text, completed, false); // Thêm công việc vào danh sách
            toggleEmptyState(); // Cập nhật trạng thái rỗng của danh sách
            updateProgress(false); // Cập nhật tiến độ khi công việc được thêm vào
        
        
        });
    }


    //Hàm này thêm một công việc mới vào danh sách
    // và cập nhật trạng thái rỗng của danh sách
    const addTask = (text, completed = false, checkCompletion = true) => {

        //Lấy giá trị từ ô nhập công việc
        const taskText = text ||  taskInput.value.trim();
        
        //Nếu ô nhập công việc rỗng, không làm gì cả
        //Nếu không có giá trị nào được nhập, hàm sẽ không làm gì cả
        if(!taskText) {
            return;
        }
        
        //Tạo một phần tử li mới và thêm nó vào danh sách công việc
        const li = document.createElement('li');
        
        //Thiết lập nội dung của phần tử li là giá trị của ô nhập công việc
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${completed ? 'checked' : ''}/>
            <span class="task-text">${taskText}</span>
            <div class="task-btns">
                <button class="btn-edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;


        const checkbox = li.querySelector('.task-checkbox');
        const btnEdit = li.querySelector('.btn-edit');

        if(completed) {
            li.classList.add('completed');
            btnEdit.disabled = true; // Vô hiệu hóa nút chỉnh sửa nếu công việc đã hoàn thành
            btnEdit.style.opacity = '0.5'; // Giảm độ mờ của nút chỉnh sửa
            btnEdit.style.pointerEvents = 'none'; // Vô hiệu hóa sự kiện chuột trên nút chỉnh sửa
        }

        checkbox.addEventListener('change', () => {
            const isChecked = checkbox.checked;
            li.classList.toggle('completed', isChecked); // Thêm hoặc xóa lớp 'completed' dựa trên trạng thái của checkbox
            btnEdit.disabled = isChecked; // Vô hiệu hóa nút chỉnh sửa nếu công việc đã hoàn thành
            btnEdit.style.opacity = isChecked ? '0.5' : '1'; // Giảm độ mờ của nút chỉnh sửa nếu công việc đã hoàn thành
            btnEdit.style.pointerEvents = isChecked ? 'none' : 'auto'; // Vô hiệu hóa sự kiện chuột trên nút chỉnh sửa nếu công việc đã hoàn thành
            updateProgress(); // Cập nhật tiến độ khi checkbox thay đổi
            saveTasksToLocalStorage(); // Lưu trạng thái công việc vào Local Storage
        });

        //Sự kiện khi người dùng nhấn nút chỉnh sửa
        btnEdit.addEventListener('click', () => {
            
            if(!checkbox.checked) {
                //Nếu checkbox chưa được chọn, cho phép chỉnh sửa công việc
                taskInput.value = li.querySelector('span').textContent;

                li.remove(); // Xóa công việc khỏi danh sách
                //Cập nhật trạng thái rỗng của danh sách công việc
                toggleEmptyState();
                updateProgress(false); // Cập nhật tiến độ khi công việc được chỉnh sửa
                saveTasksToLocalStorage(); // Lưu trạng thái công việc vào Local Storage
            }
        });
        //Sự kiện khi người dùng nhấn nút xóa 
        li.querySelector('.btn-delete').addEventListener('click', () => {
            //Khi người dùng nhấn nút xóa, phần tử li sẽ bị xóa khỏi danh sách công việc
            //Điều này sẽ loại bỏ công việc khỏi danh sách
            li.remove();
            //Cập nhật trạng thái rỗng của danh sách công việc
            //Sau khi xóa công việc, gọi hàm toggleEmptyState để kiểm tra và
            toggleEmptyState();
            updateProgress(); 
            saveTasksToLocalStorage();
        });

        //Thêm phần tử li vào danh sách công việc
        //Phần tử li này sẽ đại diện cho công việc mới được thêm vào
        taskList.appendChild(li);
        //Cập nhật trạng thái rỗng của danh sách công việc
        taskInput.value = '';
        //Sau khi thêm công việc mới, gọi hàm toggleEmptyState để kiểm tra và cập nhật trạng thái rỗng
        toggleEmptyState();
        //Cập nhật tiến độ khi công việc được thêm vào
        updateProgress(checkCompletion);
        saveTasksToLocalStorage();
    }

    //Hàm này sẽ được gọi khi người dùng nhấn nút "Thêm công việc" hoặc nhấn phím Enter trong ô nhập công việc
    addTaskBtn.addEventListener('click', (e) => {
        e.preventDefault(); // Ngăn form submit khi nhấn nút
        addTask();
    });
    //keypress là sự kiện khi người dùng nhấn phím
    //Nếu người dùng nhấn phím Enter, hàm addTask sẽ được gọi
    //Điều này cho phép người dùng có thể thêm công việc mới bằng cách nhấn phím Enter
    taskInput.addEventListener('keypress', (e) => {
        //Kiểm tra xem phím được nhấn có phải là Enter hay không
        //Nếu đúng, gọi hàm addTask để thêm công việc mới   
        if(e.key === 'Enter') {
            e.preventDefault(); // Ngăn form submit khi nhấn Enter
            // Thêm công việc mới khi người dùng nhấn Enter
            addTask();
        }
    });

    //Gọi hàm loadTasksFromLocalStorage khi trang được tải
    //Điều này sẽ lấy danh sách công việc từ Local Storage và hiển thị chúng
    loadTasksFromLocalStorage();

})

//Hàm hiệu ứng 
 const confettiEffect = () => {
    const count = 200,
    defaults = {
    origin: { y: 0.7 },
    };

    function fire(particleRatio, opts) {
    confetti(
        Object.assign({}, defaults, opts, {
        particleCount: Math.floor(count * particleRatio),
        })
    );
    }

    fire(0.25, {
    spread: 26,
    startVelocity: 55,
    });

    fire(0.2, {
    spread: 60,
    });

    fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
    });

    fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
    });

    fire(0.1, {
    spread: 120,
    startVelocity: 45,
    });
}