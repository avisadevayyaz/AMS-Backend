1. admin
  email : "admin@avisadev.com"
  pass: : "admin123456"

2. hr
  email : "hr@avisadev.com"
  pass: : "hr123456"

3. employee : Ayyaz
  email : "ayyaz@avisadev.com"
  pass: : "ayyaz123456"

4. employee : Uzair
  email : "uzair@avisadev.com"
  pass: : "uzair123456"

5. employee : Muqadas
  email : "muqadas@avisadev.com"
  pass: : "muqadas123456"


<!-- Api Done  -->

  1. Auth :

<!-- Done  -->
    * Signup
    * login
    * update password
    * get all users
    * delete user
    * get_user_by_id
    * update_user

<!-- Pending  -->

    * refresh_token
    * verify_otp
    * resend_otp
    * send_otp"

 2. Department :

   <!-- Done  -->

     * create
     * update
     * delete
     * getAll
     * getSpecific


     <!-- Specific Department Details  -->

      const departmentData = {
        _id: "dept001",
        name: "Web Development",
        description: "Responsible for developing and maintaining web applications, websites, and web-based solutions for the company.",
        status: "active",
        createdAt: "2025-01-15T10:00:00.000Z",
        updatedAt: "2025-10-10T15:30:00.000Z",
        
        manager: {
            _id: "mgr001",
            name: "John Smith",
            email: "john.smith@company.com",
            phone: "03001234567",
            role: "manager",
            profileUrl: "",
            position: "Senior Manager"
        },
        
        createdBy: {
            _id: "hr001",
            name: "Sarah HR",
            email: "sarah.hr@company.com",
            role: "hr"
        },
        
        statistics: {
            totalEmployees: 15,
            activeEmployees: 12,
            inactiveEmployees: 2,
            suspendedEmployees: 1,
            totalSalary: 750000,
            avgTenure: 2.5
        },
        
        employees: [
            {
                _id: "emp001",
                name: "Ayyaz Ahmed",
                email: "ayyaz@company.com",
                phone: "03065802752",
                profileUrl: "",
                role: "employee",
                position: "Senior Developer",
                status: "active",
                hireDate: "2023-05-15T00:00:00.000Z",
                salary: 60000
            },
            {
                _id: "emp002",
                name: "Ali Hassan",
                email: "ali@company.com",
                phone: "03001234568",
                profileUrl: "",
                role: "employee",
                position: "Junior Developer",
                status: "active",
                hireDate: "2024-03-20T00:00:00.000Z",
                salary: 45000
            },
            {
                _id: "emp003",
                name: "Fatima Khan",
                email: "fatima@company.com",
                phone: "03001234569",
                profileUrl: "",
                role: "employee",
                position: "UI/UX Designer",
                status: "active",
                hireDate: "2024-01-10T00:00:00.000Z",
                salary: 50000
            },
            {
                _id: "emp004",
                name: "Ahmed Raza",
                email: "ahmed@company.com",
                phone: "03001234570",
                profileUrl: "",
                role: "employee",
                position: "Frontend Developer",
                status: "inactive",
                hireDate: "2023-08-22T00:00:00.000Z",
                salary: 55000
            }
        ]