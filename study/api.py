import frappe

def function_project( doc, method ) : 
    counter = 0 
    skip = 0 
    for manager in doc.users :
        if manager.hide_timesheets == 1 :
            skip +=1
            continue 
        else : 
                 
                new_dailly_task = frappe.new_doc("dailly task")
                # nouvelle dailly task vide 
                new_dailly_task.manager = manager.user
                # on remplit le champs du manager avec le user
                new_dailly_task.date_from = doc.expected_start_date
                new_dailly_task.date_to = doc.expected_end_date
                new_dailly_task.project =doc.name
                new_dailly_task.insert()
                manager.hide_timesheets = 1
                counter+=1 


            # on enregistre 
    frappe.msgprint(f"number of daily task created {counter} and number of skip because it's already have to do task {skip} ")
        # on fait sortir le mess 
    