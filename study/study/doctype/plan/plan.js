// Copyright (c) 2026, salma and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Plan", {
// 	refresh(frm) {

// 	},
// });
frappe.ui.form.on("Plan Item", {
    rate(frm, cdt, cdn) {

        let row = locals[cdt][cdn];
        if (row.quantity && row.rate) {
            row.total = row.quantity * row.rate
            frm.refresh_field("item")
        }

    },
    quantity(frm, cdt, cdn) {

        let row = locals[cdt][cdn];
        if (row.quantity && row.rate) {
            row.total = row.quantity * row.rate
            frm.refresh_field("item")
        }

    },

    item(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        if (row.item) {
            frappe.db.get_value("Item", row.item, "valuation_rate")
                .then(r => {
                    if (r.message) {
                        row.rate = r.message.valuation_rate;
                        row.quantity = 1
                        row.total = row.quantity * row.rate
                        frm.refresh_field("item"); // refresh the child table
                    }
                }
                );
        }
        
        
    
    },
    
})

frappe.ui.form.on("Plan", {
/*
    setup(frm) {
    frm.set_query("item", "item", function() { 
    // set_query =  mettre un filtre 
    / le 1er item = champ et le 2eme item = table enfant 
            return {
                filters: {
                    "item_group": "Products" // on a que ca qui s'affiche 
                }
             };
        });
    },
*/
// setup → configurer/modifier le comportement de quelque chose qui existe déjà



// refresh → peut par exemple ajouter des boutons, afficher/calculer des choses
    refresh : function(frm){ // attention tab 
        average_rate_button(frm);
        reset_quantity_button(frm);
        apply_discount(frm);
        all_plans(frm);
        check_expired_discount(frm);
        

        

        frm.add_custom_button(
            __("Duplicate the item"),
            function () {
                let items = [...frm.doc.item];
                // ... = prendre les éléments du tableau et  les mettre dans un nouveau tableau.
                // "Prends chaque élément de frm.doc.item 
                // et mets-le dans un nouveau tableau."

                for (let x of items) {
                    let row = frm.add_child("item");
                    // crée une nouvelle ligne dans la table item et on copie 
                    // les informations de x dans row 

                    row.item = x.item;
                    row.quantity = x.quantity;
                    row.rate = x.rate;
                    row.total = x.total;
                }

                frm.refresh_field("item");
            },
            __("Create")
        );
// Au début, crée items = copie liste existante des lignes item.
// Ensuite, pour chaque x dans items, crée nouvelle ligne row, puis  copie les informations 
// de x dans row.


        frm.add_custom_button(
            __("Highest Price"),
            function () {
                frappe.call({
                    method: "study.study.doctype.plan.plan.highest_price",
                    args: {
                        name: frm.doc.name
                    },
                    callback: function (r) {
                        frappe.msgprint(`The highest price is ${r.message}`);
                    }
                });
            },
            __("Create")
        );
       
    }

});


function reset_quantity_button(frm) {
    frm.add_custom_button(
        __("Reset Quantity"),
        function () {
            let total_qty = 0;
            let total_amount = 0;

            frm.doc.item.forEach(row => {   // for (let x of frm.doc.item) same 
                //forEach()  méthode des tableaux JavaScript
                // pour chaque ligne (row) dans frm.doc.item
                row.quantity = 1;
                row.total = row.quantity * row.rate;

                total_qty += row.quantity;
                total_amount += row.total;
            });
// on met ca a la fin pour ne pas modifier le formaulaire
            frm.set_value("total_quantity", total_qty);
            frm.set_value("total_amount", total_amount);

            frm.refresh_field("item");
        },
        __("Create")
    );
}

function average_rate_button(frm) {
    frm.add_custom_button(
        __("Get the average"),
        function () {
            frappe.call({
                method: "study.study.doctype.plan.plan.average",
                args: {
                    name: frm.doc.name
                },
                callback: function (r) {
                    frappe.msgprint(`The average is ${r.message}`);
                }
            });
        },
        __("Create")
    );
}

function apply_discount(frm) {
    frm.add_custom_button(
        __("Apply Discount"),
        function () {
            frappe.prompt(
                [
                    {
                        fieldname: "item",
                        label: "Item",
                        fieldtype: "Link",
                        options:"Item",
                        reqd: 1
                    },

                    {
                        fieldname: "discount",
                        label: "Discount %",
                        fieldtype: "Float",
                        reqd:1
                    },

                    {
                        fieldname: "start_date",
                        label: "Start Date ",
                        fieldtype: "Date",
                        reqd:1
                    }, 

                    {
                        fieldname: "end_date",
                        label: "End Date ",
                        fieldtype: "Date",
                        reqd:1
                    }, 

                ],

                function (values) {

                    frappe.call({
                        method: "study.study.doctype.plan.plan.apply_discount",
                        args: {
                            name: frm.doc.name,
                            discount: values.discount,
                            item : values.item, // frm.doc.item  ce qui nous interesse c'est les valeurs de item et non le doc 
                            start_date: values.start_date,
                            end_date: values.end_date
                        },
                        callback: function (r) {
                            frm.reload_doc();
                            // ();//recharge le document depuis la base de données pour 
                        // récupérer les dernières données.
                        }
                    });

                },

                "Apply Discount",
                "Apply"
            );

        },
        __("Create")
    );
}


function all_plans(frm) {
    frm.add_custom_button(
        __("All Plans"),
        function () {

            frappe.call({
                method: "study.study.doctype.plan.plan.all_plans",

                callback: function (r) {
                    frappe.model.sync(r.message);
                    //synchronise les données avec le modèle Frappe
                // pour que le formulaire connaisse les nouvelles lignes

                    frappe.set_route("Form","All Plans",r.message.name);
                    // ouvre automatiquement le docqui vient d'être créé
                }
            });

        },
        __("Create")
    );
}