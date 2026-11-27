# Connect the backend to local MySQL

MySQL Workbench is the client; Spring Boot connects directly to the MySQL server configured in Workbench. The default JDBC target is `localhost:3306/work_app`, and the default username is `root`. Override `DB_URL` or `DB_USERNAME` if your Workbench connection uses different values.

The password is intentionally not stored in project files. From the project root, set it for the current PowerShell session and start Spring Boot:

```powershell
$env:DB_PASSWORD = Read-Host "MySQL root password"
.\mvnw.cmd spring-boot:run
```

Enter the configured MySQL root password at the prompt. Spring Boot then uses `spring.jpa.hibernate.ddl-auto=update` to create or update the CRM tables. The JDBC URL enables `createDatabaseIfNotExist`; the MySQL account must have permission to create `work_app` if it does not already exist. In MySQL Workbench, refresh the Schemas panel and select `work_app`.

The password environment variable applies only to that PowerShell process and its child process. Close the terminal to discard it.
