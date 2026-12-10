<?php
/**
 * URBAN WEAR — Streetwear E-Commerce Backend
 * File: back-end/Database.php
 * Mô tả: Lớp Singleton quản lý kết nối MySQLi, Prepared Statements, Exception-safe và Transaction.
 */

require_once __DIR__ . '/config.php';

class Database
{
    private static $instance = null;
    private $conn;

    public function __construct()
    {
        mysqli_report(MYSQLI_REPORT_OFF);
        $this->conn = @new mysqli(DB_HOST, DB_USERNAME, DB_PASSWORD, DB_NAME);
        if ($this->conn->connect_error) {
            error_log('[URBAN WEAR DB] Connection failed: ' . $this->conn->connect_error);
            throw new RuntimeException('Database connection failed.');
        }
        $this->conn->set_charset(DB_CHARSET);
    }

    public static function getInstance()
    {
        if (self::$instance === null) {
            self::$instance = new Database();
        }
        return self::$instance;
    }

    public function getConnection()
    {
        return $this->conn;
    }

    public function close()
    {
        if ($this->conn) {
            $this->conn->close();
            $this->conn = null;
            self::$instance = null;
        }
    }

    // SELECT nhiều dòng có dùng prepare và bind_param
    public function select($query, $types = "", $params = [])
    {
        $stmt = $this->conn->prepare($query);
        if (!$stmt) {
            error_log('[URBAN WEAR DB] Prepare error: ' . $this->conn->error);
            throw new RuntimeException('Database query preparation error.');
        }
        if (!empty($params)) {
            $stmt->bind_param($types, ...$params);
        }
        if (!$stmt->execute()) {
            $err = $stmt->error;
            $stmt->close();
            error_log('[URBAN WEAR DB] Select execute error: ' . $err);
            throw new RuntimeException('Database query execution error.');
        }
        $result = $stmt->get_result();
        $data = $result ? $result->fetch_all(MYSQLI_ASSOC) : [];
        $stmt->close();
        return $data;
    }

    // SELECT 1 dòng duy nhất
    public function selectOne($query, $types = "", $params = [])
    {
        $rows = $this->select($query, $types, $params);
        return $rows[0] ?? null;
    }

    // INSERT, UPDATE, DELETE dùng prepare và bind_param (trả về true/false)
    public function execute($query, $types = "", $params = [])
    {
        $stmt = $this->conn->prepare($query);
        if (!$stmt) {
            error_log('[URBAN WEAR DB] Prepare error: ' . $this->conn->error);
            throw new RuntimeException('Database statement preparation error.');
        }
        if (!empty($params)) {
            $stmt->bind_param($types, ...$params);
        }
        $success = $stmt->execute();
        if (!$success) {
            error_log('[URBAN WEAR DB] Execute error: ' . $stmt->error);
        }
        $stmt->close();
        return $success;
    }

    // UPDATE / DELETE trả về số dòng thực sự bị tác động (affected_rows) — chống race condition khi trừ kho
    public function executeAffected($query, $types = "", $params = [])
    {
        $stmt = $this->conn->prepare($query);
        if (!$stmt) {
            error_log('[URBAN WEAR DB] Prepare error: ' . $this->conn->error);
            throw new RuntimeException('Database statement preparation error.');
        }
        if (!empty($params)) {
            $stmt->bind_param($types, ...$params);
        }
        $success = $stmt->execute();
        $affected = $success ? (int) $stmt->affected_rows : -1;
        if (!$success) {
            error_log('[URBAN WEAR DB] ExecuteAffected error: ' . $stmt->error);
        }
        $stmt->close();
        return $affected;
    }

    // INSERT và trả về AUTO_INCREMENT ID
    public function insert($query, $types = "", $params = [])
    {
        $stmt = $this->conn->prepare($query);
        if (!$stmt) {
            error_log('[URBAN WEAR DB] Prepare error: ' . $this->conn->error);
            throw new RuntimeException('Database insert preparation error.');
        }
        if (!empty($params)) {
            $stmt->bind_param($types, ...$params);
        }
        $success = $stmt->execute();
        $insertId = $success ? (int) $this->conn->insert_id : 0;
        if (!$success) {
            error_log('[URBAN WEAR DB] Insert error: ' . $stmt->error);
        }
        $stmt->close();
        return $insertId;
    }

    public function beginTransaction()
    {
        return $this->conn->begin_transaction();
    }

    public function commit()
    {
        return $this->conn->commit();
    }

    public function rollback()
    {
        return $this->conn->rollback();
    }
}
?>
