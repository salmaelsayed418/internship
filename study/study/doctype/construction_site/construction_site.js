// Copyright (c) 2026, salma and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Construction Site", {
// 	refresh(frm) {

// 	},
// });
frappe.ui.form.on("Construction Site", {
    refresh: function(frm) {
        //check_the_budget(frm);
        close_the_site(frm);
        calculate_completion(frm);
        start_construction(frm);
        cancel_site(frm);
        new_expense(frm);
        complete_site(frm);
        //get_site_summary(frm);    APRES LE SAVE 
        check_site_risk(frm);
        all_plans(frm);
    },

    statut:function(frm){
        start_construction(frm)
        close_the_site(frm)
        cancel_site(frm)
        complete_site(frm)
        //get_site_summary(frm)     APRES LE SAVE 
       
    }, 

    after_save: function(frm) {
        get_site_summary(frm);    
    }
});

/*
function check_the_budget(frm) {
    frm.add_custom_button("Check the budget",()=>{
        if(frm.doc.amount_spent > frm.doc.budget){
            frappe.msgprint('Budget exceeded !  ')
        }
        
        else {
            frappe.msgprint(
                "Remaining budget: " + (frm.doc.budget - frm.doc.amount_spent)
            );
        }
    })
}
*/

function calculate_completion(frm){
    frm.add_custom_button("Calculate Completion", ()=>{
        frappe.call({
            method : "study.study.doctype.construction_site.construction_site.calculate_completion",
            args: {
                name: frm.doc.name
            },
            callback: function(r){
                frappe.msgprint(`The site is currently at ${r.message}% of the consumed budget.`);

            }
        })
    })
}

function new_expense(frm){
    frm.add_custom_button("Add Expense", () => {
        frappe.call({
            method: "study.study.doctype.construction_site.construction_site.new_expense",
            args: {
                name: frm.doc.name,
                new_expense: frm.doc.new_expense
            },
            callback: function(r){
                frm.reload_doc();
            }
        })

    })
}

//  PROBLEME ICI C'EST QUE A CHAQUE REFRESH AVEC UN COMPLETED ON A LE MESS 
// DU COUP ON RAJOUTE  after_save: function(frm) EN HAUT POUR QUE CA APPARAISSE QU'APRES UN SAVE 

function get_site_summary(frm){
    if (frm.doc.statut == "Completed"){
        frappe.msgprint(`
            <h3>Construction Site Summary</h3>
            <p><b>start_date:</b> ${frm.doc.start_date}  <b>to</b> <b>expecting_date:</b> ${frm.doc.expecting_date}</p> 
            <p><b>Status:</b> ${frm.doc.statut}</p>
            <p><b>Budget:</b> ${frm.doc.budget}</p>
            <p><b>Spent:</b> ${frm.doc.amount_spent}</p>
            <p><b>Remaining:</b> ${frm.doc.remaining_budget}</p>
            <p><b>New Expense:</b> ${frm.doc.new_expense}</p>
            <p><b>Progress:</b> ${frm.doc.completion_percentage}%</p>
        `);
    }
    
}

function check_site_risk(frm){
    frm.add_custom_button(
        "Check Site Risk",
        () => {
            frappe.call({
                method: "study.study.doctype.construction_site.construction_site.check_site_risk",
                args: {
                    name: frm.doc.name
                },
                callback: function(r){
                    frappe.msgprint(
                        `The site risk is: ${r.message}`
                    );
                }
            });
        }
    );
}

function start_construction(frm){
    if(frm.doc.statut == "Planned"){
        frm.add_custom_button(
            __("Start Construction"),
            function(){
                frappe.confirm(
                    "Do you want to start this construction site?",
                    () => {
                        frm.set_value("statut", "In Progress");
                        frm.set_value(
                            "start_date", frappe.datetime.get_today()
                        );
                        frm.save();
                    }
                );
            },
            __("Create")
        );
    }
    else{
        frm.remove_custom_button(
            __("Start Construction"), __("Create")
        );
    }
}


function close_the_site(frm) {
    if (frm.doc.statut == "In Progress") {
        frm.add_custom_button(
            __("Close the site"),
            function() {
                frappe.confirm(
                    "Do you want to confirm?",
                    () => {
                        frm.set_value("statut", "Completed");

                        frm.save().then(() => {
                            frappe.msgprint(
                                "The construction site has been successfully closed."
                            );
                        });
                    },
                    () => {
                        frappe.msgprint(
                            "The construction site has not been successfully closed."
                        );
                    }
                );
            },
            __("Create")
        );
    }

    else {
        frm.remove_custom_button(
            __("Close the site"),__("Create")
        );
    }
}


function complete_site(frm){
    if (frm.doc.completion_percentage == 100 && frm.doc.statut == "In Progress"){
        frm.add_custom_button(
            __("Complete Site"),
            function(){
                frappe.confirm(
                    "Do you want to complete this construction site ?",
                    () => {
                        frm.set_value("statut", "Completed");
                        frm.set_value("expecting_date", frappe.datetime.get_today());
                        frm.save();
                    }
                );
            },
            __("Create")
        );
    }
    else{
        frm.remove_custom_button(__("Complete Site"), __("Create"));
    } 
}   

function cancel_site(frm){ // PROBLEME AUCUN MOYEN DE SAVOIR QUE C'EST CANCEL 
    //if (frm.doc.statut != "Completed" ) fonctionne pas car on peut pas cancel deux fois 
    // et le dernier boutons c'est cancelled
    if (frm.doc.statut == "Planned" || frm.doc.statut == "In Progress"){
    // OU 
        frm.add_custom_button(
            __("Cancel Site"),
            function(){
                frappe.confirm(
                    "Do you want to confirm ?",
                    () => {
                        frm.set_value("statut", "Cancelled");
                        frm.save().then(() => {
                            frappe.msgprint(
                                "The site has been canceled"
                            );
                        });
                    }
                );
            },
            __("Create")
        );
    }

    else{
        frm.remove_custom_button( __("Cancel Site"),__("Create")
        );
    }
}

/*
function all_plans(frm){
    frm.add_custom_button("All Purchase Order", ()=>{
        frappe.call({
                method: "study.study.doctype.construction_site.construction_site.all_plans",
                callback: function (r) {
                    frappe.model.sync(r.message);
                    //synchronise les données avec le modèle Frappe
                // pour que le formulaire connaisse les nouvelles lignes

                    frappe.set_route("Form","All Plans",r.message.name);
                    // ouvre automatiquement le All Plans 
                        // qui vient d'être créé
                }
            });

    })
}
*/
// quand on submit un purchase order le grand total qui est la bas vient 
// automatiquement chez le amount spent de constrction site 

