frappe.ui.form.on("Material Request", { // on rajoute cette partie car quand on va dans MR on est directemnt dans purchase 
                                            // et ya rien qui s'affiche 
    refresh: function(frm) { //refresh est un événement qui se lance à chaque fois que le formulaire s'ouvre ou se recharge
        afficher_boutons(frm); //appelle la fonction afficher_boutons() en lui donnant le formulaire actuel (frm)
    },

    material_request_type: function(frm) { //fonction se lance quand le champ material_request_type est modifié
        afficher_boutons(frm);
        //appelle la même fonction afficher_boutons().
// Donc, que le formulaire s ouvre ou que l utilisateur change le type, 
// c'est exactement le même code qui décide quels boutons afficher
    }

});


//refresh(frm) s'exécute automatiquement à chaque ouverture ou rafraîchissement du formulaire. 
// Il permet donc d'afficher directement les bons boutons, même si material_request_type est déjà sélectionné.


//afficher_boutons(frm) est une fonction que l'on a créée pour regrouper toute la logique d'affichage des boutons, 
// afin de la réutiliser dans refresh et dans material_request_type sans dupliquer le code.

function afficher_boutons(frm) {   // fonction qui se lance quand on modifie material_request_type

        if (frm.doc.material_request_type == "Material Transfer") {

            frm.add_custom_button("Purchase Receipt", ()=>{
                frappe.new_doc("Purchase Receipt",{
                    "items" : frm.doc.items
                    //Prends le tableau items du Material Request 
                    // actuel et mets-le dans le champ items du nouveau Purchase Receipt
                })
            });

            frm.add_custom_button("Delivery Note", () => {  //Quand on clique dessus, la fonction () => {} est exécutée

                frappe.call({   // pour appeller une fO Python depuis Java 
                    method: "study.api.function_materiel_req",
                    args: {
                        items: frm.doc.items  //envoie à Python la liste des articles (items) du Material Request
                    },
                    callback: function(r) {  //Une fois que Python a terminé son travail, cette fonction est exécutée
                                              // r = la réponse renvoyée par Python.

                        
                        frappe.model.sync(r.message);//synchronise les données avec le modèle Frappe
                        // pour que le formulaire connaisse les nouvelles lignes
                        frappe.set_route("Form", "Delivery Note", r.message.name); // ouvre automatiquement le Delivery Note 
                        // qui vient d'être créé
                    }

                    
                });



            });

        } else {
            frm.remove_custom_button("Delivery Note");
        }

        if (frm.doc.material_request_type == "Purchase") {
                frm.add_custom_button("Create Purchase Order", () => {
                    frappe.new_doc("Purchase Order",{
                        "items":frm.doc.items
                    });
                });
            }
        
        else{
                frm.remove_custom_button('Create Purchase Order');
            }
            
}





 /*
frappe.ui.form.on("Material Request", { // {} a ne pas oublier 
    refresh : function(frm) { // : et pas = 
        afficher_boutons(frm)
    } , 

    material_request_type : function(frm) {
        afficher_boutons(frm)
    }

} ) ; // ; a la fin 

 function afficher_boutons (frm) { // oublie de fonction 
    if(frm.doc.material_request_type == "Purchase"){ // frm.doc.material_request_type et pas material_request_type et purchase entre ""
        frm.add_custom_button("Create Purchase Order", () =>{
            frappe.new_doc("Purchase Order" , { // frappe.new_doc et pas frm.new_doc
                "items" : frm.doc.items // : et pas = 
            });// ferme la ) ici et pas oublie ; 
        }); // oublie ; 
    }

    else {
        frm.remove_custom_button("Create Purchase Order"); //frm.remove et pas remove direct 
    }

    if(frm.doc.material_request_type == "Material Transfer"){
        frm.add_custom_button("Delivery Note",() => {
            frappe.call({
                method :"study.templates.test.function_materiel_req" , // oublie , 
                args : {
                    items : frm.doc.items 
                } , // oublie , 
                callback : 
                    function(r){
                        frappe.model.sync(r.message); // pas  frm.modal.sync("")
                        frappe.set_route ("Form","Delivery Note" , r.message.name)
                    }

                
            }) ; // oublie ; 
        });
        

    }

    else {
        frm.remove_custom_button("Delivery Note");

    }
}
*/



