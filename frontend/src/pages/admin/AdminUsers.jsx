import { useEffect, useState } from "react";
import API, { getErrorMessage } from "../../services/api";
import { formatDate } from "../../utils/format";

function AdminUsers() {

    const [users, setUsers] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        API.get("/admin/users")
            .then((response) => setUsers(response.data.data))
            .catch((err) => setError(getErrorMessage(err)));
    }, []);

    if (error) return <p className="message error">{error}</p>;
    if (!users) return <p className="muted">Loading users...</p>;

    return (
        <>
            <h1>Users</h1>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Orders</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.userid}>
                                <td>{user.username}</td>
                                <td>{user.email}</td>
                                <td>{user.phone || "-"}</td>
                                <td className="capitalize">{user.role}</td>
                                <td>{user.total_orders}</td>
                                <td>{formatDate(user.created_at)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

export default AdminUsers;
