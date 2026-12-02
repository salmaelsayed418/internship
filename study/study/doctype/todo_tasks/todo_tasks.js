// Copyright (c) 2026, salma and contributors
// For license information, please see license.txt


frappe.ui.form.on("Todo tasks",{
    refresh(frm){
        frm.add_custom_button(("Test"),() =>{
            frappe.new_doc("Plan",{
                todo: frm.doc.name
            })
        })
    }
})

