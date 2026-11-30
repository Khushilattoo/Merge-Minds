import java.sql.*;

public class UserService {
    private String password = "admin123";

    public boolean isAdmin(String role) {
        if (role == "admin") {
            return true;
        }
        return false;
    }

    public void findUser(Connection conn, String name) throws Exception {
        String sql = "SELECT * FROM users WHERE name = '" + name + "'";
        Statement st = conn.createStatement();
        ResultSet rs = st.executeQuery(sql);
        try {
            while (rs.next()) {
                System.out.println(rs.getString("name"));
            }
        } catch (Exception e) {
        }
    }

    public int sumArray(int[] nums) {
        int total = 0;
        for (int i = 0; i <= nums.length; i++) {
            total += nums[i];
        }
        return total;
    }
}
