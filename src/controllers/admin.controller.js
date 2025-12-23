import pool from "../db/index.js";
import{ v4 as uuid } from 'uuid'

export const listUsers = async (req,res)=>{
  const page = parseInt(req.query.page)||1;
  const limit = parseInt(req.query.limit)||10;
  const role = req.query.role;
  const search = req.query.search;
  const sort = req.query.sort||'created_at';
  const order = req.query.order==='asc'?'ASC':'DESC';

  const offset = (page-1)*limit;

  //base query
  let query = `
    SELECT id,email,role,created_at
    FROM users
    WHERE is_deleted = false
  `;

  const values = [];
  let idx = 1;

  //filter by role
  if(role){
      query+=`  AND role=$${idx++}`;
      values.push(role);
  }

  //search by email
  if(search){
    query+=`  AND email ILIKE $${idx++}`
    values.push(`%${search}%`);
  }

  //sorting whitelisted
  const allowedSort = ['email','created_at','role'];
  if(!allowedSort.includes(sort)){
    return res.status(400).json({message:"Invalid sort field"});
  }

  query+=`  ORDER BY ${sort} ${order}`
    query +=` LIMIT $${idx++} OFFSET $${idx++}`;
  values.push(limit, offset);

  const result = await pool.query(query,values);

  return res.json({
    page,
    limit,
    count:result.rows.length,
    users:result.rows
  });

};

export const updateUserRole = async(req,res)=>{
  const targetUserId = req.params.id;
  const {role} = req.body;

  const allowedRoles = ["user","admin"];
  if(!allowedRoles.includes(role)){
    return req.json({message:"Invalid role"});
  }

  //update role
  const results = await pool.query(
    `UPDATE users
    SET role=$1
    where id=$2 AND is_deleted=false
    RETURNING id,email,role
    `,
    [role,targetUserId]
  )
  if (results.rowCount===0){
    return res.status(404).json({message:"User not found"});
  }
  //audit log
  await pool.query(
    `INSERT INTO audit_logs (id, action, performed_by, target_id)
    VALUES ($1,$2,$3,$4)
    `,
    [uuid(), "ROLE_UPDATED", req.user.sub, targetUserId]
  );
  return res.json({
    message: "User role updated",
    user: results.rows[0]
  });
}

export const softDeleteUser = async(req,res)=>{

  const targetUserId = req.params.id;
  //soft delete
  const results = await pool.query(
    `
    UPDATE users
    SET is_deleted=true
    WHERE id=$1 AND is_deleted=false
    RETURNING id, email
    `,
    [targetUserId]
  );
  if(results.rowCount===0){
    return res.status(404).json({message:"User not found"});
  }
  //audit log
    await pool.query(
    `
    INSERT INTO audit_logs (id, action, performed_by, target_id)
    VALUES ($1, $2, $3, $4)
    `,
    [uuid(), "USER_DELETED", req.user.sub, targetUserId]
  );

  return res.json({
    message: "User soft-deleted",
    user: results.rows[0]
  });

}

